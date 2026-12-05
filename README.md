# Software Digital Signing and Verification System

A beginner-friendly web application for demonstrating DSA digital signatures and file-integrity verification with SHA-256.

## Features

- 2048-bit DSA key-pair generation
- Encrypted private-key PEM download
- Public-key PEM download
- Signing with the exact uploaded file bytes
- Separate `.sig` signature download
- Signature verification
- Clear valid/invalid results
- Single-byte tampering demonstration copy
- Responsive cyber-security themed interface

## Technology

- Frontend: Next.js App Router, JavaScript, React, Tailwind CSS
- Backend: Python, FastAPI, Uvicorn
- Cryptography: Python `cryptography`
- Hash: SHA-256
- Signature: DSA

## Cryptographic workflow

Signing:

```text
Original file bytes -> SHA-256 -> DSA sign with private key -> .sig file
```

Verification:

```text
Uploaded file bytes + signature + public key -> DSA verification -> VALID or INVALID
```

SHA-256 produces a fixed-size representation of the file bytes. DSA verifies that the signature corresponds to the supplied public key and file bytes. A valid signature does not independently prove real-world identity or certificate trust.

## Project structure

```text
frontend/
  app/keys/page.js
  app/sign/page.js
  app/verify/page.js
  components/
  lib/api.js
backend/
  modules/key_generation.py
  modules/signing.py
  modules/verification.py
  main.py
  test_main.py
PROJECT_CHECKLIST.md
render.yaml
```

## Prerequisites

- Node.js 20 or newer
- npm
- Python 3.11 or newer
- Git

## Local installation

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
copy .env.example .env
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

API documentation is available at `http://127.0.0.1:8000/docs`.

### Frontend

Open another terminal:

```powershell
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## API endpoints

### `GET /health`

Returns backend health status.

### `POST /generate-keys`

Multipart form field:

- `password`: at least 8 characters

Returns encrypted private PEM, public PEM, filenames, and algorithm information.

### `POST /sign`

Multipart fields:

- `file`: software file
- `privateKey`: encrypted DSA private-key PEM
- `password`: private-key password

Returns the digital signature as a downloadable binary response.

### `POST /verify`

Multipart fields:

- `file`: original or modified file
- `signature`: `.sig` signature
- `publicKey`: DSA public-key PEM

Returns `valid`, `status`, `message`, filename, size, and SHA-256.

Invalid signatures are normal verification outcomes and return HTTP 200 with `"valid": false`. Invalid key formats and malformed requests return HTTP 400 or 422.

## Demonstration

1. Open `/keys`, enter a strong password, and generate the key pair.
2. Download `private-key.pem` and `public-key.pem`.
3. Open `/sign`, upload a file and private key, enter the password, and download the `.sig` file.
4. Open `/verify`, upload the original file, `.sig` file, and public key.
5. Confirm `VALID SIGNATURE`.
6. Click **Create modified copy**.
7. Upload the modified copy with the old signature and public key.
8. Confirm `INVALID SIGNATURE`.

## Testing

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m pytest -q
```

Frontend:

```powershell
cd frontend
npm run lint
npm run build
```

## Deployment

### Backend on Render

1. Push the repository to GitHub.
2. Create a Render Web Service.
3. Set root directory to `backend`.
4. Build command: `pip install -r requirements.txt`
5. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Set `FRONTEND_ORIGIN` to the Vercel frontend origin.
7. Set `MAX_UPLOAD_BYTES` to `10485760`.

### Frontend on Vercel

1. Import the repository.
2. Set root directory to `frontend`.
3. Set `NEXT_PUBLIC_API_URL` to the Render HTTPS URL.
4. Deploy.
5. Update Render `FRONTEND_ORIGIN` to the Vercel HTTPS origin.

Render free services may sleep. Local execution remains fully supported.

## Security limitations

- Private-key material is sent to this educational backend for signing.
- The backend does not intentionally persist uploaded files or keys.
- Private contents and passwords are not logged.
- Production must use HTTPS.
- CORS allows only configured frontend origins.
- Upload size is limited to 10 MB by default.
- Public-key possession alone does not establish real-world identity.
- A production code-signing system should use secure local or hardware-backed key storage.
