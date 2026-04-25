import requests
import json

BASE_URL = "http://localhost:8000"

# Test the chat with the user's actual message
test_message = "yesterday I meet Gopendra"
conversation_history = []

print("=== Test 1: First message ===")
response = requests.post(f"{BASE_URL}/chat/", json={
    "message": test_message,
    "conversation_history": conversation_history
})
print(f"Status: {response.status_code}")
print(f"Response: {json.dumps(response.json(), indent=2)}")

# Update conversation history
conversation_history.append({"role": "user", "content": test_message})
conversation_history.append({"role": "assistant", "content": response.json().get("reply", "")})

# Test second message
test_message2 = "that was telephonic and discussed new cardiovascular drug, positive sentiment, shared brochure, agreed to send clinical trial data"
print("\n=== Test 2: Second message (detailed) ===")
response2 = requests.post(f"{BASE_URL}/chat/", json={
    "message": test_message2,
    "conversation_history": conversation_history
})
print(f"Status: {response2.status_code}")
print(f"Response: {json.dumps(response2.json(), indent=2)}")

# Test with a complete message in one go
print("\n=== Test 3: Complete message in one go ===")
complete_message = "Met Dr. Gopendra yesterday via telephone, discussed new cardiovascular drug, positive sentiment, shared brochure, agreed to send clinical trial data"
response3 = requests.post(f"{BASE_URL}/chat/", json={
    "message": complete_message,
    "conversation_history": []
})
print(f"Status: {response3.status_code}")
print(f"Response: {json.dumps(response3.json(), indent=2)}")
