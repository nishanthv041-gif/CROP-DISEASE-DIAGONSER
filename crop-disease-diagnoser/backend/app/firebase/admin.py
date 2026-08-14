import os
import json
import firebase_admin
from firebase_admin import credentials, auth, firestore, storage
from app.config import settings

firebase_app = None
is_firebase_initialized = False

def initialize_firebase_admin():
    """
    Initializes the Firebase Admin SDK.
    Supports:
    1. Path to service account JSON (FIREBASE_SERVICE_ACCOUNT_KEY)
    2. JSON string in environment variable (FIREBASE_SERVICE_ACCOUNT_JSON)
    3. Default application credentials
    4. Safe fallback for local development when credentials are not yet set
    """
    global firebase_app, is_firebase_initialized
    
    if is_firebase_initialized:
        return firebase_app

    service_account_path = os.getenv("FIREBASE_SERVICE_ACCOUNT_KEY", "")
    service_account_json_str = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "")
    project_id = os.getenv("FIREBASE_PROJECT_ID", "")

    try:
        if service_account_path and os.path.exists(service_account_path):
            cred = credentials.Certificate(service_account_path)
            firebase_app = firebase_admin.initialize_app(cred)
            is_firebase_initialized = True
            print(f"[Firebase Admin] Initialized with service account file: {service_account_path}")
        elif service_account_json_str:
            cred_dict = json.loads(service_account_json_str)
            cred = credentials.Certificate(cred_dict)
            firebase_app = firebase_admin.initialize_app(cred)
            is_firebase_initialized = True
            print("[Firebase Admin] Initialized with service account JSON env variable")
        elif project_id:
            cred = credentials.ApplicationDefault()
            firebase_app = firebase_admin.initialize_app(cred, {"projectId": project_id})
            is_firebase_initialized = True
            print(f"[Firebase Admin] Initialized with application default credentials for project {project_id}")
        else:
            # Fallback initialization for developer offline sandbox
            if not firebase_admin._apps:
                firebase_app = firebase_admin.initialize_app()
            else:
                firebase_app = firebase_admin.get_app()
            is_firebase_initialized = True
            print("[Firebase Admin] Initialized with default sandbox app")
    except Exception as e:
        print(f"[Firebase Admin Warning] Could not initialize Firebase Admin SDK: {e}. Dev fallback active.")
        is_firebase_initialized = False

    return firebase_app

# Run initialization on import
initialize_firebase_admin()
