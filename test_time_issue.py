import requests
import json

BASE_URL = "http://localhost:8000"

# Test the scenario: initial message, then add time
conversation_history = []

# First message
message1 = "Met Dr. Sarah Johnson today, discussed new cardiovascular drug, positive sentiment, shared brochure"
print("=== Test 1: Initial message ===")
response1 = requests.post(f"{BASE_URL}/chat/", json={
    "message": message1,
    "conversation_history": conversation_history
})
print(f"Status: {response1.status_code}")
print(f"Response: {json.dumps(response1.json(), indent=2)}")

conversation_history.append({"role": "user", "content": message1})
conversation_history.append({"role": "assistant", "content": response1.json().get("reply", "")})

# Second message - add time
message2 = "at 6 pm"
print("\n=== Test 2: Add time ===")
response2 = requests.post(f"{BASE_URL}/chat/", json={
    "message": message2,
    "conversation_history": conversation_history,
    "current_interaction_id": response1.json().get("interaction_id")
})
print(f"Status: {response2.status_code}")
print(f"Response: {json.dumps(response2.json(), indent=2)}")

# Test with a complete message including time
print("\n=== Test 3: Complete message with time ===")
message3 = "Met Dr. Sarah Johnson today at 6 pm, discussed new cardiovascular drug, positive sentiment, shared brochure"
response3 = requests.post(f"{BASE_URL}/chat/", json={
    "message": message3,
    "conversation_history": []
})
print(f"Status: {response3.status_code}")
print(f"Response: {json.dumps(response3.json(), indent=2)}")
