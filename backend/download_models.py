"""Download model checkpoints into the paths used by the inference modules.

Set MODEL_<ORGAN>_URL to a private HTTPS object URL in the deployment
environment. Optional MODEL_<ORGAN>_SHA256 variables verify each artifact.
"""

import hashlib
import os
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener


ROOT_DIR = Path(__file__).resolve().parent.parent
MODEL_FILES = {
    "BRAIN": Path("models/brain/best_hybrid_quantum_brain.pth"),
    "LUNG": Path("models/lung/best_classical_cnn_lung.keras"),
    "BREAST": Path("models/breast/BUSI_MobileNetV2_Model.pth"),
    "LIVER": Path("models/liver/mobilenetv2_liver_final.keras"),
    "SKIN": Path("models/skin/skin_disease_ResNet18_11_classes.keras"),
}
CHUNK_SIZE = 1024 * 1024


class HTTPSOnlyRedirectHandler(HTTPRedirectHandler):
    def redirect_request(self, request, file_pointer, code, message, headers, new_url):
        if urlparse(new_url).scheme.lower() != "https":
            raise ValueError("Model artifact redirects must remain on HTTPS")
        return super().redirect_request(
            request, file_pointer, code, message, headers, new_url
        )


def download_model(organ: str, relative_path: Path) -> None:
    url_key = f"MODEL_{organ}_URL"
    checksum_key = f"MODEL_{organ}_SHA256"
    url = os.environ.get(url_key, "").strip()
    if not url:
        raise RuntimeError(f"Required Render environment variable {url_key} is missing")
    if urlparse(url).scheme.lower() != "https":
        raise ValueError(f"{url_key} must be an HTTPS URL")

    target = ROOT_DIR / relative_path
    target.parent.mkdir(parents=True, exist_ok=True)
    temporary = target.with_name(f"{target.name}.download")
    expected_checksum = os.environ.get(checksum_key, "").strip().lower()

    try:
        request = Request(url, headers={"User-Agent": "HQ2CL-model-downloader/1.0"})
        opener = build_opener(HTTPSOnlyRedirectHandler())
        try:
            with opener.open(request, timeout=120) as response, temporary.open("wb") as output:
                digest = hashlib.sha256()
                size = 0
                while True:
                    chunk = response.read(CHUNK_SIZE)
                    if not chunk:
                        break
                    output.write(chunk)
                    digest.update(chunk)
                    size += len(chunk)
        except Exception as exc:
            raise RuntimeError(
                f"Could not download {organ.lower()} model; check {url_key} "
                f"({type(exc).__name__})"
            ) from None

        if size == 0:
            raise RuntimeError(f"Downloaded model artifact for {organ} is empty")

        actual_checksum = digest.hexdigest()
        if expected_checksum and actual_checksum != expected_checksum:
            raise RuntimeError(f"SHA-256 check failed for {organ} model artifact")

        os.replace(temporary, target)
        print(f"Downloaded {organ.lower()} model ({size / (1024 * 1024):.1f} MB)")
    finally:
        if temporary.exists():
            temporary.unlink()


def main() -> None:
    for organ, relative_path in MODEL_FILES.items():
        download_model(organ, relative_path)


if __name__ == "__main__":
    main()
