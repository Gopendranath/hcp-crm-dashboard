import requests
import json

BASE_URL = "http://localhost:8000"

# Test with sentiment
message = "Met Dr. Williams today, discussed new drug, positive sentiment, shared brochure"
print("=== Test: Sentiment extraction ===")
response = requests.post(f"{BASE_URL}/chat/", json={
    "message": message,
    "conversation_history": []
})
print(f"Status: {response.status_code}")
print(f"Response: {json.dumps(response.json(), indent=2)}")
