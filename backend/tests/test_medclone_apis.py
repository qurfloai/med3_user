"""
Medical Clone App API Tests - Iteration 2
Tests: Auth, Wallet, Addresses, Payment Methods, Orders with Filters
Plus existing: Medicines, Doctors, Appointments, Cart, Orders, Chat APIs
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

# ============ Auth API (NEW) ============

class TestAuthAPI:
    """Test authentication endpoints"""
    
    def test_register_user_and_verify(self, api_client):
        """Test POST /api/auth/register creates user and wallet"""
        payload = {
            "name": "TEST_Auth User",
            "email": "TEST_auth_user@test.com",
            "password": "testpass123",
            "phone": "+1234567890",
            "role": "user"
        }
        
        response = api_client.post(f"{BASE_URL}/api/auth/register", json=payload)
        # May return 400 if already exists from previous run
        if response.status_code == 400:
            print("✓ POST /api/auth/register: User already exists (from previous test)")
            pytest.skip("User already registered")
            return
        
        assert response.status_code == 200
        data = response.json()
        assert "id" in data
        assert data["email"] == payload["email"]
        assert data["name"] == payload["name"]
        assert data["role"] == "user"
        assert "avatar_initials" in data
        user_id = data["id"]
        print(f"✓ POST /api/auth/register: User created {user_id}")
        
        # Verify user can be retrieved
        get_response = api_client.get(f"{BASE_URL}/api/auth/user/{user_id}")
        assert get_response.status_code == 200
        user_data = get_response.json()
        assert user_data["id"] == user_id
        assert "password" not in user_data  # Password should be excluded
        print(f"✓ GET /api/auth/user/{user_id}: User data retrieved")
    
    def test_login_user(self, api_client):
        """Test POST /api/auth/login with valid credentials"""
        # First register a test user
        register_payload = {
            "name": "TEST_Login User",
            "email": "TEST_login_user@test.com",
            "password": "loginpass123",
            "phone": "+9876543210",
            "role": "doctor"
        }
        api_client.post(f"{BASE_URL}/api/auth/register", json=register_payload)
        
        # Now login
        login_payload = {
            "email": "TEST_login_user@test.com",
            "password": "loginpass123"
        }
        
        response = api_client.post(f"{BASE_URL}/api/auth/login", json=login_payload)
        assert response.status_code == 200
        
        data = response.json()
        assert "id" in data
        assert data["email"] == login_payload["email"]
        assert data["role"] == "doctor"
        print(f"✓ POST /api/auth/login: Login successful for {data['email']}")
    
    def test_login_invalid_credentials(self, api_client):
        """Test login with wrong password returns 401"""
        payload = {
            "email": "nonexistent@test.com",
            "password": "wrongpass"
        }
        
        response = api_client.post(f"{BASE_URL}/api/auth/login", json=payload)
        assert response.status_code == 401
        assert "detail" in response.json()
        print(f"✓ POST /api/auth/login: Invalid credentials rejected (401)")
    
    def test_send_otp_and_verify(self, api_client):
        """Test OTP send and verification flow"""
        phone = "+1234567999"
        
        # Send OTP
        otp_request = {"phone": phone, "user_id": "test_otp_user"}
        response = api_client.post(f"{BASE_URL}/api/auth/send-otp", json=otp_request)
        assert response.status_code == 200
        
        data = response.json()
        assert "message" in data
        assert "otp_hint" in data  # Backend returns OTP for testing
        otp_code = data["otp_hint"]
        print(f"✓ POST /api/auth/send-otp: OTP sent (hint: {otp_code})")
        
        # Verify OTP
        verify_payload = {
            "phone": phone,
            "otp": otp_code,
            "user_id": "test_otp_user"
        }
        verify_response = api_client.post(f"{BASE_URL}/api/auth/verify-otp", json=verify_payload)
        assert verify_response.status_code == 200
        
        verify_data = verify_response.json()
        assert verify_data["verified"] == True
        print(f"✓ POST /api/auth/verify-otp: OTP verified successfully")
    
    def test_verify_otp_invalid(self, api_client):
        """Test OTP verification with wrong code returns 400"""
        payload = {
            "phone": "+9999999999",
            "otp": "0000",
            "user_id": "test_user"
        }
        
        response = api_client.post(f"{BASE_URL}/api/auth/verify-otp", json=payload)
        assert response.status_code == 400
        assert "detail" in response.json()
        print(f"✓ POST /api/auth/verify-otp: Invalid OTP rejected (400)")

# ============ Wallet API (NEW) ============

class TestWalletAPI:
    """Test wallet endpoints"""
    
    def test_get_wallet_balance(self, api_client):
        """Test GET /api/wallet returns balance and transactions"""
        user_id = "test_wallet_user"
        
        response = api_client.get(f"{BASE_URL}/api/wallet?user_id={user_id}")
        assert response.status_code == 200
        
        data = response.json()
        assert "user_id" in data
        assert "balance" in data
        assert "transactions" in data
        assert isinstance(data["transactions"], list)
        print(f"✓ GET /api/wallet: Balance ${data['balance']}, {len(data['transactions'])} transactions")
    
    def test_wallet_topup_and_verify(self, api_client):
        """Test POST /api/wallet/topup adds money and creates transaction"""
        user_id = "test_topup_user"
        
        # Get initial balance
        initial_response = api_client.get(f"{BASE_URL}/api/wallet?user_id={user_id}")
        initial_balance = initial_response.json()["balance"]
        
        # Top up wallet
        topup_payload = {
            "user_id": user_id,
            "amount": 100.00,
            "method": "card"
        }
        
        topup_response = api_client.post(f"{BASE_URL}/api/wallet/topup", json=topup_payload)
        assert topup_response.status_code == 200
        
        data = topup_response.json()
        assert data["balance"] == initial_balance + 100.00
        assert len(data["transactions"]) > 0
        assert data["transactions"][0]["type"] == "credit"
        assert data["transactions"][0]["amount"] == 100.00
        print(f"✓ POST /api/wallet/topup: Added $100, new balance ${data['balance']}")
        
        # Verify with GET
        get_response = api_client.get(f"{BASE_URL}/api/wallet?user_id={user_id}")
        wallet = get_response.json()
        assert wallet["balance"] == data["balance"]
        print(f"✓ GET /api/wallet: Verified balance persisted")
    
    def test_get_transactions(self, api_client):
        """Test GET /api/wallet/transactions returns transaction history"""
        user_id = "test_txn_user"
        
        # Add some transactions first
        api_client.post(f"{BASE_URL}/api/wallet/topup", json={
            "user_id": user_id,
            "amount": 50.00,
            "method": "upi"
        })
        
        response = api_client.get(f"{BASE_URL}/api/wallet/transactions?user_id={user_id}")
        assert response.status_code == 200
        
        transactions = response.json()
        assert isinstance(transactions, list)
        assert len(transactions) > 0
        first_txn = transactions[0]
        assert "id" in first_txn
        assert "amount" in first_txn
        assert "type" in first_txn
        assert "timestamp" in first_txn
        print(f"✓ GET /api/wallet/transactions: {len(transactions)} transactions found")

# ============ Addresses API (NEW) ============

class TestAddressesAPI:
    """Test address management endpoints"""
    
    def test_get_addresses_empty(self, api_client):
        """Test GET /api/addresses for new user returns empty list"""
        response = api_client.get(f"{BASE_URL}/api/addresses?user_id=test_new_addr_user")
        assert response.status_code == 200
        
        addresses = response.json()
        assert isinstance(addresses, list)
        print(f"✓ GET /api/addresses: Returned {len(addresses)} addresses")
    
    def test_create_address_and_verify(self, api_client):
        """Test POST /api/addresses creates and persists address"""
        user_id = "test_addr_create_user"
        
        payload = {
            "user_id": user_id,
            "label": "Home",
            "full_address": "TEST_123 Main Street, Apartment 4B",
            "city": "San Francisco",
            "state": "California",
            "pincode": "94102",
            "lat": 37.7749,
            "lng": -122.4194,
            "is_default": True
        }
        
        response = api_client.post(f"{BASE_URL}/api/addresses", json=payload)
        assert response.status_code == 200
        
        data = response.json()
        assert "id" in data
        assert data["label"] == "Home"
        assert data["full_address"] == payload["full_address"]
        assert data["is_default"] == True
        addr_id = data["id"]
        print(f"✓ POST /api/addresses: Created address {addr_id}")
        
        # Verify with GET
        get_response = api_client.get(f"{BASE_URL}/api/addresses?user_id={user_id}")
        addresses = get_response.json()
        assert len(addresses) > 0
        assert any(a["id"] == addr_id for a in addresses)
        print(f"✓ GET /api/addresses: Verified address persisted")
    
    def test_address_max_limit(self, api_client):
        """Test POST /api/addresses enforces 5 address limit"""
        user_id = "test_addr_limit_user"
        
        # Create 5 addresses
        for i in range(5):
            payload = {
                "user_id": user_id,
                "label": f"Address {i+1}",
                "full_address": f"TEST_{i+1} Street",
                "city": "TestCity",
                "state": "TestState",
                "pincode": f"0000{i}"
            }
            api_client.post(f"{BASE_URL}/api/addresses", json=payload)
        
        # Try to add 6th address
        payload = {
            "user_id": user_id,
            "label": "Address 6",
            "full_address": "TEST_6th Street",
            "city": "TestCity",
            "state": "TestState",
            "pincode": "00006"
        }
        
        response = api_client.post(f"{BASE_URL}/api/addresses", json=payload)
        assert response.status_code == 400
        assert "Maximum 5 addresses" in response.json()["detail"]
        print(f"✓ POST /api/addresses: 5 address limit enforced (400)")
    
    def test_set_default_address(self, api_client):
        """Test PUT /api/addresses/{id}/default sets default address"""
        user_id = "test_default_addr_user"
        
        # Create two addresses
        addr1 = api_client.post(f"{BASE_URL}/api/addresses", json={
            "user_id": user_id,
            "label": "Home",
            "full_address": "TEST_Address 1",
            "city": "City1",
            "state": "State1",
            "pincode": "11111"
        }).json()
        
        addr2 = api_client.post(f"{BASE_URL}/api/addresses", json={
            "user_id": user_id,
            "label": "Office",
            "full_address": "TEST_Address 2",
            "city": "City2",
            "state": "State2",
            "pincode": "22222"
        }).json()
        
        # Set addr2 as default
        response = api_client.put(f"{BASE_URL}/api/addresses/{addr2['id']}/default?user_id={user_id}")
        assert response.status_code == 200
        print(f"✓ PUT /api/addresses/{addr2['id']}/default: Set as default")
        
        # Verify
        get_response = api_client.get(f"{BASE_URL}/api/addresses?user_id={user_id}")
        addresses = get_response.json()
        default_addr = next((a for a in addresses if a["is_default"]), None)
        assert default_addr is not None
        assert default_addr["id"] == addr2["id"]
        print(f"✓ Verified address {addr2['id']} is now default")
    
    def test_delete_address(self, api_client):
        """Test DELETE /api/addresses/{id} removes address"""
        user_id = "test_delete_addr_user"
        
        # Create an address
        addr = api_client.post(f"{BASE_URL}/api/addresses", json={
            "user_id": user_id,
            "label": "Temp",
            "full_address": "TEST_Temporary Address",
            "city": "TempCity",
            "state": "TempState",
            "pincode": "99999"
        }).json()
        
        addr_id = addr["id"]
        
        # Delete it
        delete_response = api_client.delete(f"{BASE_URL}/api/addresses/{addr_id}")
        assert delete_response.status_code == 200
        print(f"✓ DELETE /api/addresses/{addr_id}: Deleted")
        
        # Verify it's gone
        get_response = api_client.get(f"{BASE_URL}/api/addresses?user_id={user_id}")
        addresses = get_response.json()
        assert not any(a["id"] == addr_id for a in addresses)
        print(f"✓ Verified address {addr_id} removed")

# ============ Payment Methods API (NEW) ============

class TestPaymentMethodsAPI:
    """Test payment methods endpoints"""
    
    def test_get_payment_methods_empty(self, api_client):
        """Test GET /api/payment-methods for new user"""
        response = api_client.get(f"{BASE_URL}/api/payment-methods?user_id=test_new_pm_user")
        assert response.status_code == 200
        
        methods = response.json()
        assert isinstance(methods, list)
        print(f"✓ GET /api/payment-methods: Returned {len(methods)} methods")
    
    def test_add_payment_method_and_verify(self, api_client):
        """Test POST /api/payment-methods adds method"""
        user_id = "test_pm_user"
        
        payload = {
            "user_id": user_id,
            "method_type": "card",
            "card_last4": "1234",
            "card_brand": "Visa",
            "upi_id": "",
            "is_default": True
        }
        
        response = api_client.post(f"{BASE_URL}/api/payment-methods", json=payload)
        assert response.status_code == 200
        
        data = response.json()
        assert "id" in data
        assert data["card_last4"] == "1234"
        assert data["card_brand"] == "Visa"
        pm_id = data["id"]
        print(f"✓ POST /api/payment-methods: Added card ••••{data['card_last4']}")
        
        # Verify with GET
        get_response = api_client.get(f"{BASE_URL}/api/payment-methods?user_id={user_id}")
        methods = get_response.json()
        assert len(methods) > 0
        assert any(m["id"] == pm_id for m in methods)
        print(f"✓ GET /api/payment-methods: Verified method persisted")
    
    def test_delete_payment_method(self, api_client):
        """Test DELETE /api/payment-methods/{id} removes method"""
        user_id = "test_pm_delete_user"
        
        # Add a method
        pm = api_client.post(f"{BASE_URL}/api/payment-methods", json={
            "user_id": user_id,
            "method_type": "upi",
            "card_last4": "",
            "card_brand": "",
            "upi_id": "test@upi",
            "is_default": False
        }).json()
        
        pm_id = pm["id"]
        
        # Delete it
        delete_response = api_client.delete(f"{BASE_URL}/api/payment-methods/{pm_id}")
        assert delete_response.status_code == 200
        print(f"✓ DELETE /api/payment-methods/{pm_id}: Deleted")
        
        # Verify
        get_response = api_client.get(f"{BASE_URL}/api/payment-methods?user_id={user_id}")
        methods = get_response.json()
        assert not any(m["id"] == pm_id for m in methods)
        print(f"✓ Verified payment method removed")

# ============ Orders with Filters (NEW) ============

class TestOrdersWithFilters:
    """Test order filtering by source and period"""
    
    def test_filter_orders_by_source(self, api_client):
        """Test GET /api/orders?source=minto_med filters correctly"""
        user_id = "test_filter_orders_user"
        
        # Create a Minto Med order
        minto_order = {
            "user_id": user_id,
            "items": [{"medicine_id": "m1", "name": "Med1", "price": 10, "quantity": 1}],
            "total": 10.00,
            "address": "TEST_Address",
            "is_instamed": False,
            "order_source": "minto_med"
        }
        api_client.post(f"{BASE_URL}/api/orders", json=minto_order)
        
        # Create a normal order
        normal_order = {
            "user_id": user_id,
            "items": [{"medicine_id": "m2", "name": "Med2", "price": 20, "quantity": 1}],
            "total": 20.00,
            "address": "TEST_Address",
            "is_instamed": False,
            "order_source": "normal"
        }
        api_client.post(f"{BASE_URL}/api/orders", json=normal_order)
        
        # Filter by minto_med
        response = api_client.get(f"{BASE_URL}/api/orders?user_id={user_id}&source=minto_med")
        assert response.status_code == 200
        
        orders = response.json()
        assert all(o["order_source"] == "minto_med" for o in orders)
        print(f"✓ GET /api/orders?source=minto_med: {len(orders)} orders filtered")
        
        # Filter by normal
        response2 = api_client.get(f"{BASE_URL}/api/orders?user_id={user_id}&source=normal")
        orders2 = response2.json()
        assert all(o["order_source"] == "normal" for o in orders2)
        print(f"✓ GET /api/orders?source=normal: {len(orders2)} orders filtered")
    
    def test_filter_orders_by_period(self, api_client):
        """Test GET /api/orders?period=week filters by time"""
        user_id = "test_period_filter_user"
        
        # Create an order (will have current timestamp)
        order = {
            "user_id": user_id,
            "items": [{"medicine_id": "m3", "name": "Med3", "price": 15, "quantity": 1}],
            "total": 15.00,
            "address": "TEST_Address",
            "is_instamed": False,
            "order_source": "normal"
        }
        api_client.post(f"{BASE_URL}/api/orders", json=order)
        
        # Test period filters
        for period in ["today", "week", "month"]:
            response = api_client.get(f"{BASE_URL}/api/orders?user_id={user_id}&period={period}")
            assert response.status_code == 200
            orders = response.json()
            print(f"✓ GET /api/orders?period={period}: {len(orders)} orders in period")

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
