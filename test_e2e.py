import urllib.request
import json

def verify_full_stack():
    print("==================================================")
    print("  AI Crop Disease Diagnoser Full-Stack Test")
    print("==================================================")

    # 1. Backend APIs
    health_url = "http://127.0.0.1:8000/api/health"
    with urllib.request.urlopen(health_url) as res:
        data = json.loads(res.read().decode())
        print(f"[PASSED] Backend Health Check: status='{data.get('status')}'")

    crops_url = "http://127.0.0.1:8000/api/crops"
    with urllib.request.urlopen(crops_url) as res:
        crops = json.loads(res.read().decode())
        print(f"[PASSED] Crops API: Loaded {len(crops)} crops. (Sample: {crops[0]['crop_name']})")

    diseases_url = "http://127.0.0.1:8000/api/diseases"
    with urllib.request.urlopen(diseases_url) as res:
        diseases = json.loads(res.read().decode())
        print(f"[PASSED] Diseases API: Loaded {len(diseases)} pathology profiles. (Sample: {diseases[0]['disease_name']})")

    # 2. Frontend Next.js Routes
    routes = [
        "/",
        "/auth",
        "/dashboard",
        "/dashboard/detect",
        "/dashboard/history",
        "/dashboard/crops",
        "/dashboard/diseases",
        "/dashboard/assistant",
        "/dashboard/admin",
        "/dashboard/profile",
    ]

    print("\n--------------------------------------------------")
    print("  Testing Next.js SSR / Static Frontend Pages")
    print("--------------------------------------------------")
    for r in routes:
        url = f"http://localhost:3000{r}"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req) as res:
            html = res.read().decode()
            print(f"[PASSED] Route {r:22} -> HTTP {res.status} (Length: {len(html)} bytes)")

    print("\n==================================================")
    print("  ALL FULL-STACK ENDPOINTS VERIFIED SUCCESSFULLY!")
    print("==================================================")

if __name__ == "__main__":
    verify_full_stack()
