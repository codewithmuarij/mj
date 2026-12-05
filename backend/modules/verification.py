from cryptography.exceptions import InvalidKey, InvalidSignature
from cryptography.hazmat.primitives import serialization, hashes
from cryptography.hazmat.primitives.asymmetric import dsa


def load_public_key(public_key_pem: bytes) -> dsa.DSAPublicKey:
    try:
        public_key = serialization.load_pem_public_key(public_key_pem)
    except (ValueError, TypeError) as exc:
        raise ValueError("The supplied public-key file is invalid or corrupted.") from exc

    if not isinstance(public_key, dsa.DSAPublicKey):
        raise ValueError("The supplied key is not a DSA public key.")
    return public_key


def verify_file_signature(file_bytes: bytes, signature: bytes, public_key_pem: bytes) -> bool:
    public_key = load_public_key(public_key_pem)
    try:
        public_key.verify(signature, file_bytes, hashes.SHA256())
        return True
    except InvalidSignature:
        return False
    except InvalidKey as exc:
        raise ValueError("The supplied public key is invalid.") from exc
