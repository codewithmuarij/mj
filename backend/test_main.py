from fastapi.testclient import TestClient

from main import app


client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_generate_keys():
    response = client.post("/generate-keys", data={"password": "test-password-123"})
    assert response.status_code == 200
    body = response.json()
    assert "BEGIN ENCRYPTED PRIVATE KEY" in body["privateKeyPem"]
    assert "BEGIN PUBLIC KEY" in body["publicKeyPem"]


def test_sign_verify_and_tamper():
    password = "test-password-123"
    keys = client.post("/generate-keys", data={"password": password})
    assert keys.status_code == 200
    private_pem = keys.json()["privateKeyPem"].encode()
    public_pem = keys.json()["publicKeyPem"].encode()

    original = b"software release version 1"
    signed = client.post(
        "/sign",
        data={"password": password},
        files={
            "file": ("release.bin", original, "application/octet-stream"),
            "privateKey": ("private-key.pem", private_pem, "application/x-pem-file"),
        },
    )
    assert signed.status_code == 200

    valid = client.post(
        "/verify",
        files={
            "file": ("release.bin", original, "application/octet-stream"),
            "signature": ("release.bin.sig", signed.content, "application/octet-stream"),
            "publicKey": ("public-key.pem", public_pem, "application/x-pem-file"),
        },
    )
    assert valid.status_code == 200
    assert valid.json()["valid"] is True

    tampered = client.post(
        "/verify",
        files={
            "file": ("release.bin", original[:-1] + b"2", "application/octet-stream"),
            "signature": ("release.bin.sig", signed.content, "application/octet-stream"),
            "publicKey": ("public-key.pem", public_pem, "application/x-pem-file"),
        },
    )
    assert tampered.status_code == 200
    assert tampered.json()["valid"] is False


def test_wrong_password_and_corrupted_signature():
    password = "test-password-123"
    keys = client.post("/generate-keys", data={"password": password}).json()
    private_pem = keys["privateKeyPem"].encode()
    original = b"test"

    wrong_password = client.post(
        "/sign",
        data={"password": "wrong-password"},
        files={
            "file": ("test.txt", original, "text/plain"),
            "privateKey": ("private-key.pem", private_pem, "application/x-pem-file"),
        },
    )
    assert wrong_password.status_code == 400

    signed = client.post(
        "/sign",
        data={"password": password},
        files={
            "file": ("test.txt", original, "text/plain"),
            "privateKey": ("private-key.pem", private_pem, "application/x-pem-file"),
        },
    )
    assert signed.status_code == 200
    public_pem = keys["publicKeyPem"].encode()
    corrupted = client.post(
        "/verify",
        files={
            "file": ("test.txt", original, "text/plain"),
            "signature": ("test.txt.sig", b"not-a-dsa-signature", "application/octet-stream"),
            "publicKey": ("public-key.pem", public_pem, "application/x-pem-file"),
        },
    )
    assert corrupted.status_code == 200
    assert corrupted.json()["valid"] is False


def test_incorrect_public_key():
    password = "test-password-123"
    first_keys = client.post("/generate-keys", data={"password": password}).json()
    second_keys = client.post("/generate-keys", data={"password": password}).json()
    original = b"release-package"

    signed = client.post(
        "/sign",
        data={"password": password},
        files={
            "file": ("release.zip", original, "application/zip"),
            "privateKey": ("private-key.pem", first_keys["privateKeyPem"].encode(), "application/x-pem-file"),
        },
    )
    assert signed.status_code == 200

    wrong_key = client.post(
        "/verify",
        files={
            "file": ("release.zip", original, "application/zip"),
            "signature": ("release.zip.sig", signed.content, "application/octet-stream"),
            "publicKey": ("other-public-key.pem", second_keys["publicKeyPem"].encode(), "application/x-pem-file"),
        },
    )
    assert wrong_key.status_code == 200
    assert wrong_key.json()["valid"] is False


def test_missing_and_invalid_uploads():
    missing = client.post("/generate-keys")
    assert missing.status_code == 422

    missing_sign_fields = client.post("/sign")
    assert missing_sign_fields.status_code == 422

    invalid_public_key = client.post(
        "/verify",
        files={
            "file": ("test.txt", b"test", "text/plain"),
            "signature": ("test.sig", b"signature", "application/octet-stream"),
            "publicKey": ("public.pem", b"not a PEM key", "application/x-pem-file"),
        },
    )
    assert invalid_public_key.status_code == 400
