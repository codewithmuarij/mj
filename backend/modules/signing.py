from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import dsa
from cryptography.hazmat.primitives import hashes


def load_encrypted_private_key(private_key_pem: bytes, password: str) -> dsa.DSAPrivateKey:
    if not password:
        raise ValueError("A private-key password is required.")
    if len(password) > 1024:
        raise ValueError("The private-key password is too long.")

    try:
        private_key = serialization.load_pem_private_key(
            private_key_pem,
            password=password.encode("utf-8"),
        )
    except (ValueError, TypeError) as exc:
        raise ValueError("Invalid private key or incorrect password.") from exc

    if not isinstance(private_key, dsa.DSAPrivateKey):
        raise ValueError("The supplied key is not a DSA private key.")
    return private_key


def sign_file(file_bytes: bytes, private_key_pem: bytes, password: str) -> bytes:
    private_key = load_encrypted_private_key(private_key_pem, password)
    try:
        return private_key.sign(file_bytes, hashes.SHA256())
    except Exception as exc:
        raise ValueError("The file could not be signed.") from exc
