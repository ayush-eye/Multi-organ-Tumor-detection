import os
import io
import sys
from pathlib import Path
import cv2
import numpy as np

# Setup paths
ROOT = Path(__file__).parent.parent.resolve()
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "backend"))

from backend.app import app

def make_test_image_bytes():
    img = np.zeros((224, 224, 3), dtype=np.uint8)
    cv2.circle(img, (112, 112), 40, (200, 200, 200), -1)
    _, buf = cv2.imencode(".jpg", img)
    return io.BytesIO(buf.tobytes())

def run_tests():
    client = app.test_client()
    print("========================================")
    print("Testing HQ2CL 5/5 Models Backend & API")
    print("========================================")

    # 1. Health Endpoint
    res = client.get("/health")
    assert res.status_code == 200, f"/health failed: {res.status_code}"
    h_data = res.get_json()
    print("[PASS] /health response:", h_data["models_present"])
    assert h_data["models_present"]["brain"] is True
    assert h_data["models_present"]["breast"] is True
    assert h_data["models_present"]["liver"] is True
    assert h_data["models_present"]["skin"] is True
    assert h_data["models_present"]["lung"] is True

    # 2. Status Endpoint
    res = client.get("/api/status")
    assert res.status_code == 200, f"/api/status failed: {res.status_code}"
    s_data = res.get_json()["models"]
    for organ in ["brain", "breast", "liver", "skin", "lung"]:
        print(f"[PASS] {organ.upper()} available: {s_data[organ]['available']} | Path: {s_data[organ]['resolved_path']}")
        assert s_data[organ]["available"] is True

    # 3. Analyze Brain
    print("\n--- Testing Brain Analysis ---")
    data = {"organ": "brain", "file": (make_test_image_bytes(), "test_brain.jpg")}
    res = client.post("/api/analyze", data=data, content_type="multipart/form-data")
    assert res.status_code == 200, f"Brain analyze failed: {res.status_code} {res.get_data(as_text=True)}"
    b_json = res.get_json()
    print(f"[PASS] Brain prediction: {b_json['prediction']} (conf: {b_json['confidence']})")
    print(f"       Class probs: {b_json['class_probabilities']}")
    print(f"       Grad-CAM generated: {bool(b_json.get('gradcam'))}")

    # 4. Analyze Breast
    print("\n--- Testing Breast Analysis ---")
    data = {"organ": "breast", "file": (make_test_image_bytes(), "test_breast.jpg")}
    res = client.post("/api/analyze", data=data, content_type="multipart/form-data")
    assert res.status_code == 200, f"Breast analyze failed: {res.status_code} {res.get_data(as_text=True)}"
    br_json = res.get_json()
    print(f"[PASS] Breast prediction: {br_json['prediction']} (conf: {br_json['confidence']})")
    print(f"       Class probs (3 classes): {br_json['class_probabilities']}")
    print(f"       Grad-CAM generated: {bool(br_json.get('gradcam'))}")
    assert len(br_json["class_probabilities"]) == 3

    # 5. Analyze Liver
    print("\n--- Testing Liver Analysis ---")
    data = {"organ": "liver", "file": (make_test_image_bytes(), "test_liver.jpg")}
    res = client.post("/api/analyze", data=data, content_type="multipart/form-data")
    assert res.status_code == 200, f"Liver analyze failed: {res.status_code} {res.get_data(as_text=True)}"
    l_json = res.get_json()
    print(f"[PASS] Liver prediction: {l_json['prediction']} (conf: {l_json['confidence']})")
    print(f"       Class probs (5 classes): {l_json['class_probabilities']}")
    assert len(l_json["class_probabilities"]) == 5

    # 6. Analyze Skin
    print("\n--- Testing Skin Analysis ---")
    data = {"organ": "skin", "file": (make_test_image_bytes(), "test_skin.jpg")}
    res = client.post("/api/analyze", data=data, content_type="multipart/form-data")
    assert res.status_code == 200, f"Skin analyze failed: {res.status_code} {res.get_data(as_text=True)}"
    sk_json = res.get_json()
    print(f"[PASS] Skin prediction: {sk_json['prediction']} (conf: {sk_json['confidence']})")
    print(f"       Class probs (11 classes): {sk_json['class_probabilities']}")
    assert len(sk_json["class_probabilities"]) == 11

    # 7. Analyze Lung
    print("\n--- Testing Lung Analysis ---")
    data = {"organ": "lung", "file": (make_test_image_bytes(), "test_lung.jpg")}
    res = client.post("/api/analyze", data=data, content_type="multipart/form-data")
    assert res.status_code == 200, f"Lung analyze failed: {res.status_code} {res.get_data(as_text=True)}"
    lu_json = res.get_json()
    print(f"[PASS] Lung prediction: {lu_json['prediction']} (conf: {lu_json['confidence']})")
    print(f"       Class probs (6 classes): {lu_json['class_probabilities']}")
    assert len(lu_json["class_probabilities"]) == 6
    assert lu_json["framework"] == "tensorflow"

    print("\n========================================")
    print("ALL TESTS PASSED SUCCESSFULLY! (5/5 Active)")
    print("========================================")

if __name__ == "__main__":
    run_tests()
