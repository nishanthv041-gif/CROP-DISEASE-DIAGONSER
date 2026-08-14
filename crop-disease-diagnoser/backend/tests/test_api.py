import os
import io
import pytest
from fastapi.testclient import TestClient
from PIL import Image
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_get_crops():
    response = client.get("/api/crops")
    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0
    assert any(c["crop_name"] == "Tomato" for c in data)

def test_get_diseases():
    response = client.get("/api/diseases")
    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0
    assert any("Blight" in d["disease_name"] for d in data)

def test_phone_otp_and_login_flow():
    # 1. Send OTP
    send_resp = client.post("/api/auth/phone/send-otp", json={
        "country_code": "+91",
        "phone": "9876543210"
    })
    assert send_resp.status_code in [200, 429]
    if send_resp.status_code == 200:
        dev_otp = send_resp.json().get("dev_otp")
        assert dev_otp is not None
        
        # 2. Verify OTP
        verify_resp = client.post("/api/auth/phone/verify-otp", json={
            "phone": "+919876543210",
            "otp": dev_otp
        })
        assert verify_resp.status_code == 200
        token_data = verify_resp.json()
        assert "access_token" in token_data
        assert token_data["user"]["phone"] == "+919876543210"

def test_google_login_mock():
    resp = client.post("/api/auth/google", json={
        "id_token": "mock_google_farmer",
        "email": "farmer.test@example.com",
        "name": "Test Farmer"
    })
    assert resp.status_code == 200
    token_data = resp.json()
    assert "access_token" in token_data
    token = token_data["access_token"]

    # Test /api/auth/me with token
    me_resp = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "farmer.demo@cropai.org" or "farmer" in me_resp.json()["email"]

def test_prediction_inference():
    # Login first
    login_resp = client.post("/api/auth/google", json={
        "id_token": "mock_google_farmer",
        "email": "farmer.test@example.com",
        "name": "Test Farmer"
    })
    token = login_resp.json()["access_token"]

    # Create dummy leaf image
    img = Image.new("RGB", (256, 256), color=(34, 139, 34))
    img_bytes = io.BytesIO()
    img.save(img_bytes, format="JPEG")
    img_bytes.seek(0)

    pred_resp = client.post(
        "/api/predictions",
        files={"file": ("leaf.jpg", img_bytes, "image/jpeg")},
        data={"notes": "Field plot 4 observation"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert pred_resp.status_code == 200
    pred_data = pred_resp.json()
    assert "crop" in pred_data
    assert "disease" in pred_data
    assert "confidence" in pred_data
    assert pred_data["confidence"] > 0
    assert "clinical_info" in pred_data
    assert "top_predictions" in pred_data

def test_assistant_chat():
    login_resp = client.post("/api/auth/google", json={
        "id_token": "mock_google_farmer",
        "email": "farmer.test@example.com",
        "name": "Test Farmer"
    })
    token = login_resp.json()["access_token"]

    # English query
    chat_resp = client.post(
        "/api/assistant/chat",
        json={"message": "How to treat tomato blight?", "language": "en"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert chat_resp.status_code == 200
    assert "Mancozeb" in chat_resp.json()["reply"] or "blight" in chat_resp.json()["reply"].lower()

    # Tamil query
    chat_resp_ta = client.post(
        "/api/assistant/chat",
        json={"message": "தக்காளி இலை கருகல் சிகிச்சை என்ன?", "language": "ta"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert chat_resp_ta.status_code == 200
    assert "சிகிச்சை" in chat_resp_ta.json()["reply"] or "தாமிர" in chat_resp_ta.json()["reply"]
