"""
Medical Clone App API Tests
Tests: Medicines, Doctors, Appointments, Cart, Orders, Chat APIs
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', '').rstrip('/')

if not BASE_URL:
    pytest.skip("EXPO_PUBLIC_BACKEND_URL not set", allow_module_level=True)

@pytest.fixture
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session

# ============ Health Check ============

class TestHealthCheck:
    """Basic health check"""
    
    def test_root_endpoint(self, api_client):
        """Test root API endpoint"""
        response = api_client.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print(f"✓ Root endpoint: {data['message']}")

# ============ Medicines API ============

class TestMedicinesAPI:
    """Test medicines endpoints"""
    
    def test_get_medicines(self, api_client):
        """Test GET /api/medicines returns seeded data"""
        response = api_client.get(f"{BASE_URL}/api/medicines")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0, "No medicines found - seed data missing"
        
        # Verify structure
        first_med = data[0]
        assert "id" in first_med
        assert "name" in first_med
        assert "price" in first_med
        assert "category" in first_med
        print(f"✓ GET /api/medicines: {len(data)} medicines found")
    
    def test_get_medicines_with_search(self, api_client):
        """Test medicine search functionality"""
        response = api_client.get(f"{BASE_URL}/api/medicines?search=Paracetamol")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        if len(data) > 0:
            assert "Paracetamol" in data[0]["name"]
        print(f"✓ Search 'Paracetamol': {len(data)} results")
    
    def test_get_medicines_with_category(self, api_client):
        """Test medicine category filter"""
        response = api_client.get(f"{BASE_URL}/api/medicines?category=Pain Relief")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        if len(data) > 0:
            assert data[0]["category"] == "Pain Relief"
        print(f"✓ Category 'Pain Relief': {len(data)} medicines")
    
    def test_get_categories(self, api_client):
        """Test GET /api/medicines/categories returns categories"""
        response = api_client.get(f"{BASE_URL}/api/medicines/categories")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        assert "All" in data
        print(f"✓ GET /api/medicines/categories: {len(data)} categories")

# ============ Doctors API ============

class TestDoctorsAPI:
    """Test doctors endpoints"""
    
    def test_get_doctors(self, api_client):
        """Test GET /api/doctors returns seeded data"""
        response = api_client.get(f"{BASE_URL}/api/doctors")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0, "No doctors found - seed data missing"
        
        # Verify structure
        first_doc = data[0]
        assert "id" in first_doc
        assert "name" in first_doc
        assert "specialty" in first_doc
        assert "consultation_fee" in first_doc
        assert "available_slots" in first_doc
        print(f"✓ GET /api/doctors: {len(data)} doctors found")
    
    def test_get_doctors_with_search(self, api_client):
        """Test doctor search functionality"""
        response = api_client.get(f"{BASE_URL}/api/doctors?search=Sarah")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        if len(data) > 0:
            assert "Sarah" in data[0]["name"]
        print(f"✓ Search 'Sarah': {len(data)} results")
    
    def test_get_doctors_with_specialty(self, api_client):
        """Test doctor specialty filter"""
        response = api_client.get(f"{BASE_URL}/api/doctors?specialty=Cardiologist")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        if len(data) > 0:
            assert data[0]["specialty"] == "Cardiologist"
        print(f"✓ Specialty 'Cardiologist': {len(data)} doctors")
    
    def test_get_specialties(self, api_client):
        """Test GET /api/doctors/specialties returns specialties"""
        response = api_client.get(f"{BASE_URL}/api/doctors/specialties")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        assert "All" in data
        print(f"✓ GET /api/doctors/specialties: {len(data)} specialties")

# ============ Appointments API ============

class TestAppointmentsAPI:
    """Test appointments endpoints with Create→GET verification"""
    
    def test_create_appointment_and_verify(self, api_client):
        """Test POST /api/appointments creates and persists appointment"""
        payload = {
            "doctor_id": "test_doctor_123",
            "doctor_name": "Dr. Test",
            "specialty": "General Physician",
            "date": "2026-02-15",
            "time_slot": "10:00",
            "reason": "Test checkup",
            "user_id": "test_user_appointments"
        }
        
        create_response = api_client.post(f"{BASE_URL}/api/appointments", json=payload)
        assert create_response.status_code == 200
        
        created = create_response.json()
        assert "id" in created
        assert created["doctor_name"] == payload["doctor_name"]
        assert created["status"] == "confirmed"
        appt_id = created["id"]
        print(f"✓ POST /api/appointments: Created appointment {appt_id}")
        
        # Verify with GET
        get_response = api_client.get(f"{BASE_URL}/api/appointments?user_id=test_user_appointments")
        assert get_response.status_code == 200
        
        appointments = get_response.json()
        assert isinstance(appointments, list)
        assert any(a["id"] == appt_id for a in appointments), "Created appointment not found in GET"
        print(f"✓ GET /api/appointments: Verified appointment persisted")
    
    def test_cancel_appointment(self, api_client):
        """Test DELETE /api/appointments/{id} cancels appointment"""
        # Create appointment first
        payload = {
            "doctor_id": "test_doctor_456",
            "doctor_name": "Dr. Cancel Test",
            "specialty": "Pediatrician",
            "date": "2026-03-01",
            "time_slot": "14:00",
            "user_id": "test_user_cancel"
        }
        
        create_response = api_client.post(f"{BASE_URL}/api/appointments", json=payload)
        appt_id = create_response.json()["id"]
        
        # Cancel it
        delete_response = api_client.delete(f"{BASE_URL}/api/appointments/{appt_id}")
        assert delete_response.status_code == 200
        print(f"✓ DELETE /api/appointments/{appt_id}: Cancelled")
        
        # Verify status changed
        get_response = api_client.get(f"{BASE_URL}/api/appointments?user_id=test_user_cancel")
        appointments = get_response.json()
        cancelled_appt = next((a for a in appointments if a["id"] == appt_id), None)
        assert cancelled_appt is not None
        assert cancelled_appt["status"] == "cancelled"
        print(f"✓ Verified appointment status changed to 'cancelled'")

# ============ Cart API ============

class TestCartAPI:
    """Test cart endpoints"""
    
    def test_get_empty_cart(self, api_client):
        """Test GET /api/cart for new user returns empty cart"""
        response = api_client.get(f"{BASE_URL}/api/cart?user_id=test_user_empty_cart")
        assert response.status_code == 200
        
        data = response.json()
        assert "user_id" in data
        assert "items" in data
        assert data["items"] == []
        print(f"✓ GET /api/cart: Empty cart returned")
    
    def test_update_cart_and_verify(self, api_client):
        """Test POST /api/cart updates cart and persists"""
        payload = {
            "user_id": "test_user_cart_update",
            "items": [
                {
                    "medicine_id": "med_123",
                    "name": "Test Medicine",
                    "price": 10.99,
                    "quantity": 2,
                    "image_url": ""
                }
            ]
        }
        
        update_response = api_client.post(f"{BASE_URL}/api/cart", json=payload)
        assert update_response.status_code == 200
        
        result = update_response.json()
        assert "message" in result
        assert "items" in result
        assert len(result["items"]) == 1
        print(f"✓ POST /api/cart: Updated cart with {len(result['items'])} item")
        
        # Verify with GET
        get_response = api_client.get(f"{BASE_URL}/api/cart?user_id=test_user_cart_update")
        assert get_response.status_code == 200
        
        cart = get_response.json()
        assert len(cart["items"]) == 1
        assert cart["items"][0]["medicine_id"] == "med_123"
        print(f"✓ GET /api/cart: Verified cart persisted")

# ============ Orders API ============

class TestOrdersAPI:
    """Test orders endpoints"""
    
    def test_create_order_and_verify(self, api_client):
        """Test POST /api/orders creates order and clears cart"""
        user_id = "test_user_order"
        
        # First add items to cart
        cart_payload = {
            "user_id": user_id,
            "items": [
                {"medicine_id": "med_order_1", "name": "Order Med 1", "price": 15.00, "quantity": 1, "image_url": ""}
            ]
        }
        api_client.post(f"{BASE_URL}/api/cart", json=cart_payload)
        
        # Create order
        order_payload = {
            "user_id": user_id,
            "items": cart_payload["items"],
            "total": 17.99,
            "address": "123 Test St",
            "is_instamed": False
        }
        
        create_response = api_client.post(f"{BASE_URL}/api/orders", json=order_payload)
        assert create_response.status_code == 200
        
        order = create_response.json()
        assert "id" in order
        assert order["status"] == "confirmed"
        assert order["delivery_type"] in ["Standard", "InstaMed Express"]
        print(f"✓ POST /api/orders: Created order {order['id']}")
        
        # Verify order in GET
        get_response = api_client.get(f"{BASE_URL}/api/orders?user_id={user_id}")
        assert get_response.status_code == 200
        
        orders = get_response.json()
        assert len(orders) > 0
        assert any(o["id"] == order["id"] for o in orders)
        print(f"✓ GET /api/orders: Verified order persisted")
        
        # Verify cart is cleared
        cart_response = api_client.get(f"{BASE_URL}/api/cart?user_id={user_id}")
        cart = cart_response.json()
        assert len(cart["items"]) == 0, "Cart should be cleared after order"
        print(f"✓ Verified cart cleared after order")
    
    def test_create_instamed_order(self, api_client):
        """Test InstaMed express order creation"""
        order_payload = {
            "user_id": "test_user_instamed",
            "items": [
                {"medicine_id": "med_fast", "name": "Fast Med", "price": 20.00, "quantity": 1, "image_url": ""}
            ],
            "total": 23.99,
            "address": "456 Express Ave",
            "is_instamed": True
        }
        
        response = api_client.post(f"{BASE_URL}/api/orders", json=order_payload)
        assert response.status_code == 200
        
        order = response.json()
        assert order["delivery_type"] == "InstaMed Express"
        print(f"✓ InstaMed order created: {order['delivery_type']}")

# ============ Chat API ============

class TestChatAPI:
    """Test AskNursy chat endpoints"""
    
    def test_chat_endpoint(self, api_client):
        """Test POST /api/chat returns AI response"""
        payload = {
            "message": "What is Paracetamol used for?",
            "session_id": "test_session"
        }
        
        response = api_client.post(f"{BASE_URL}/api/chat", json=payload, timeout=30)
        assert response.status_code == 200
        
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 0
        print(f"✓ POST /api/chat: Received AI response ({len(data['response'])} chars)")
    
    def test_chat_history(self, api_client):
        """Test GET /api/chat/history returns chat history"""
        # Send a message first
        payload = {
            "message": "Test message for history",
            "session_id": "test_history_session"
        }
        api_client.post(f"{BASE_URL}/api/chat", json=payload, timeout=30)
        
        # Get history
        response = api_client.get(f"{BASE_URL}/api/chat/history?session_id=test_history_session")
        assert response.status_code == 200
        
        history = response.json()
        assert isinstance(history, list)
        assert len(history) > 0
        assert "user_message" in history[0]
        assert "ai_response" in history[0]
        print(f"✓ GET /api/chat/history: {len(history)} messages")

# ============ Health Records API ============

class TestHealthRecordsAPI:
    """Test health records endpoints"""
    
    def test_create_health_record_and_verify(self, api_client):
        """Test POST /api/health-records creates and persists record"""
        payload = {
            "user_id": "test_user_records",
            "title": "Test Blood Report",
            "record_type": "lab_test",
            "doctor_name": "Dr. Test Lab",
            "date": "2026-01-15",
            "notes": "All normal"
        }
        
        create_response = api_client.post(f"{BASE_URL}/api/health-records", json=payload)
        assert create_response.status_code == 200
        
        record = create_response.json()
        assert "id" in record
        assert record["title"] == payload["title"]
        print(f"✓ POST /api/health-records: Created record {record['id']}")
        
        # Verify with GET
        get_response = api_client.get(f"{BASE_URL}/api/health-records?user_id=test_user_records")
        assert get_response.status_code == 200
        
        records = get_response.json()
        assert len(records) > 0
        assert any(r["id"] == record["id"] for r in records)
        print(f"✓ GET /api/health-records: Verified record persisted")

# ============ Cleanup ============

@pytest.fixture(scope="session", autouse=True)
def cleanup_test_data(request):
    """Clean up test data after all tests"""
    def finalizer():
        print("\n✓ All API tests completed")
    request.addfinalizer(finalizer)
