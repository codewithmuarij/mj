import hashlib
import os

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from modules.key_generation import generate_dsa_key_pair
from modules.signing import sign_file
from modules.verification import verify_file_signature


MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_BYTES", str(10 * 1024 * 1024)))

app = FastAPI(title="Software Digital Signing and Verification System")

frontend_origins = [
    origin.strip()
    for origin in os.getenv("FRONTEND_ORIGIN", "http://localhost:3000").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


async def read_upload(upload: UploadFile, label: str) -> bytes:
    if upload is None:
        raise HTTPException(status_code=400, detail=f"{label} is required.")
    try:
        contents = await upload.read(MAX_UPLOAD_BYTES + 1)
    except Exception:
        raise HTTPException(status_code=400, detail=f"{label} could not be read.")
    if not contents:
        raise HTTPException(status_code=400, detail=f"{label} is empty.")
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"{label} exceeds the {MAX_UPLOAD_BYTES // (1024 * 1024)} MB upload limit.",
        )
    return contents


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/generate-keys")
async def generate_keys(password: str = Form(...)):
    try:
        private_pem, public_pem = generate_dsa_key_pair(password)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {
        "privateKeyPem": private_pem.decode("ascii"),
        "publicKeyPem": public_pem.decode("ascii"),
        "privateKeyFilename": "private-key.pem",
        "publicKeyFilename": "public-key.pem",
        "algorithm": "DSA",
        "keySize": 2048,
        "hashAlgorithm": "SHA-256",
    }


@app.post("/sign")
async def sign(
    file: UploadFile = File(...),
    privateKey: UploadFile = File(...),
    password: str = Form(...),
):
    file_bytes = await read_upload(file, "File")
    private_key_bytes = await read_upload(privateKey, "Private-key file")
    try:
        signature = sign_file(file_bytes, private_key_bytes, password)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    signature_filename = f"{file.filename}.sig"
    return Response(
        content=signature,
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{signature_filename}"',
            "X-Original-Filename": file.filename or "uploaded-file",
            "X-SHA256": hashlib.sha256(file_bytes).hexdigest(),
            "X-File-Size": str(len(file_bytes)),
        },
    )


@app.post("/verify")
async def verify(
    file: UploadFile = File(...),
    signature: UploadFile = File(...),
    publicKey: UploadFile = File(...),
):
    file_bytes = await read_upload(file, "File")
    signature_bytes = await read_upload(signature, "Signature file")
    public_key_bytes = await read_upload(publicKey, "Public-key file")
    try:
        valid = verify_file_signature(file_bytes, signature_bytes, public_key_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {
        "valid": valid,
        "status": "VALID SIGNATURE" if valid else "INVALID SIGNATURE",
        "message": (
            "The uploaded file matches the digital signature and supplied public key."
            if valid
            else "File integrity check failed: the digital signature is invalid."
        ),
        "filename": file.filename,
        "fileSize": len(file_bytes),
        "sha256": hashlib.sha256(file_bytes).hexdigest(),
    }
