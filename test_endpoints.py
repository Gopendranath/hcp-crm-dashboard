import requests
import json

BASE_URL = "http://localhost:8000"

errors = []

def test_endpoint(method, url, data=None, expected_status=200):
    try:
        if method == "GET":
            response = requests.get(f"{BASE_URL}{url}")
        elif method == "POST":
            response = requests.post(f"{BASE_URL}{url}", json=data)
        elif method == "PUT":
            response = requests.put(f"{BASE_URL}{url}", json=data)
        elif method == "DELETE":
            response = requests.delete(f"{BASE_URL}{url}")
        
        if response.status_code != expected_status:
            errors.append(f"{method} {url} - Expected {expected_status}, got {response.status_code}: {response.text}")
            print(f"❌ {method} {url} - Status: {response.status_code}")
            print(f"   Request: {data}")
            print(f"   Response: {response.text}")
        else:
            print(f"✅ {method} {url} - Status: {response.status_code}")
            if data:
                print(f"   Request: {data}")
            if response.text:
                print(f"   Response: {response.text[:200]}")
        return response
    except Exception as e:
        errors.append(f"{method} {url} - Exception: {str(e)}")
        print(f"❌ {method} {url} - Exception: {str(e)}")
        return None

print("=== Testing Chat Endpoints ===")
test_endpoint("POST", "/chat/simple", expected_status=200)
test_endpoint("POST", "/chat/", {"message": "hello", "conversation_history": []}, expected_status=200)

print("\n=== Testing HCP Endpoints ===")
# Create HCP
hcp_response = test_endpoint("POST", "/hcps/", {
    "name": "Dr. Test",
    "specialization": "Cardiology",
    "hospital": "Test Hospital",
    "email": "test@example.com",
    "phone": "123-456-7890",
    "territory": "North"
}, expected_status=201)

hcp_id = None
if hcp_response and hcp_response.status_code == 201:
    hcp_id = hcp_response.json().get("id")
    print(f"Created HCP with ID: {hcp_id}")

# List HCPs
test_endpoint("GET", "/hcps/", expected_status=200)

if hcp_id:
    # Get specific HCP
    test_endpoint("GET", f"/hcps/{hcp_id}", expected_status=200)
    
    # Update HCP
    test_endpoint("PUT", f"/hcps/{hcp_id}", {
        "name": "Dr. Test Updated"
    }, expected_status=200)
    
    # Delete HCP
    test_endpoint("DELETE", f"/hcps/{hcp_id}", expected_status=204)

print("\n=== Testing Material Endpoints ===")
# Create Material
material_response = test_endpoint("POST", "/materials/", {
    "name": "Test Brochure",
    "type": "Brochure",
    "description": "Test material"
}, expected_status=201)

material_id = None
if material_response and material_response.status_code == 201:
    material_id = material_response.json().get("id")
    print(f"Created Material with ID: {material_id}")

# List Materials
test_endpoint("GET", "/materials/", expected_status=200)

if material_id:
    # Get specific Material
    test_endpoint("GET", f"/materials/{material_id}", expected_status=200)
    
    # Update Material
    test_endpoint("PUT", f"/materials/{material_id}", {
        "name": "Test Brochure Updated"
    }, expected_status=200)
    
    # Delete Material (will be done after sample test)
    pass

print("\n=== Testing HCP for Interaction ===")
# Create HCP for interaction
hcp_response = test_endpoint("POST", "/hcps/", {
    "name": "Dr. Interaction Test",
    "specialization": "Oncology",
    "hospital": "Test Hospital",
    "email": "interaction@example.com",
    "phone": "123-456-7890",
    "territory": "South"
}, expected_status=201)

hcp_id = None
if hcp_response and hcp_response.status_code == 201:
    hcp_id = hcp_response.json().get("id")
    print(f"Created HCP for interaction with ID: {hcp_id}")

print("\n=== Testing Interaction Endpoints ===")
if hcp_id:
    # Create Interaction
    interaction_response = test_endpoint("POST", "/interactions/", {
        "hcp_id": hcp_id,
        "interaction_type": "In-Person Visit",
        "date": "2024-01-15",
        "time": "10:00",
        "attendees": ["Dr. Smith", "Nurse Johnson"],
        "topics_discussed": "New drug launch",
        "materials_shared": ["Brochure A"],
        "sentiment": "Positive",
        "outcomes": "Agreed to trial",
        "follow_up_actions": "Send samples"
    }, expected_status=201)

    interaction_id = None
    if interaction_response and interaction_response.status_code == 201:
        interaction_id = interaction_response.json().get("id")
        print(f"Created Interaction with ID: {interaction_id}")

    # List Interactions
    test_endpoint("GET", "/interactions/", expected_status=200)

    if interaction_id:
        # Get specific Interaction
        test_endpoint("GET", f"/interactions/{interaction_id}", expected_status=200)
        
        # Update Interaction
        test_endpoint("PUT", f"/interactions/{interaction_id}", {
            "sentiment": "Neutral"
        }, expected_status=200)
        
        print("\n=== Testing Sample Endpoints ===")
        # Create Sample
        sample_response = test_endpoint("POST", "/samples/", {
            "interaction_id": interaction_id,
            "material_id": material_id if material_id else "00000000-0000-0000-0000-000000000000",
            "quantity": 10
        }, expected_status=201)

        # List Samples
        test_endpoint("GET", "/samples/", expected_status=200)
        
        # Get Samples by Interaction
        test_endpoint("GET", f"/samples/{interaction_id}", expected_status=200)
        
        # Delete Interaction (cascades to samples)
        test_endpoint("DELETE", f"/interactions/{interaction_id}", expected_status=204)

    # Delete HCP
    test_endpoint("DELETE", f"/hcps/{hcp_id}", expected_status=204)

# Delete Material
if material_id:
    test_endpoint("DELETE", f"/materials/{material_id}", expected_status=204)

print("\n=== Summary ===")
if errors:
    print("Errors found:")
    for error in errors:
        print(f"  - {error}")
else:
    print("All endpoints passed!")
