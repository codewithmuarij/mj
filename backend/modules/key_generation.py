from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import dsa


def generate_dsa_key_pair(password: str) -> tuple[bytes, bytes]:
    if not password:
        raise ValueError("A private-key password is required.")
    if len(password) < 8:
        raise ValueError("The private-key password must contain at least 8 characters.")
    if len(password) > 1024:
        raise ValueError("The private-key password is too long.")

    private_key = dsa.generate_private_key(key_size=2048)
    private_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.BestAvailableEncryption(password.encode("utf-8")),
    )
    public_pem = private_key.public_key().public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    )
    return private_pem, public_pem
