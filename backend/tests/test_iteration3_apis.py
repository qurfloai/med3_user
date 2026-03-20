"""
Iteration 3 API Tests - InstaMed & Conversations
Tests new endpoints: /api/instamed/*, /api/conversations/*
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

# ============ InstaMed API ============

class TestInstamedAPI:
    """Test InstaMed endpoints"""
    
    def test_get_flash_deals(self, api_client):
        """Test GET /api/instamed/deals returns medicines with discount >= 15%"""
        response = api_client.get(f"{BASE_URL}/api/instamed/deals")
        assert response.status_code == 200
        
        deals = response.json()
        assert isinstance(deals, list)
        assert len(deals) > 0, "No flash deals found"
        
        # Verify all deals have discount >= 15%
        for deal in deals:
            assert "discount_percent" in deal
            assert deal["discount_percent"] >= 15, f"Deal {deal['name']} has discount {deal['discount_percent']} < 15%"
            assert "name" in deal
            assert "price" in deal
            assert "category" in deal
        
        print(f"✓ GET /api/instamed/deals: {len(deals)} flash deals returned")
    
    def test_get_bestsellers(self, api_client):
        """Test GET /api/instamed/bestsellers returns in-stock medicines"""
        response = api_client.get(f"{BASE_URL}/api/instamed/bestsellers")
        assert response.status_code == 200
        
        bestsellers = response.json()
        assert isinstance(bestsellers, list)
        assert len(bestsellers) > 0, "No bestsellers found"
        
        # Verify structure
        for med in bestsellers:
            assert "id" in med
            assert "name" in med
            assert "price" in med
            assert "in_stock" in med
            assert med["in_stock"] == True
        
        print(f"✓ GET /api/instamed/bestsellers: {len(bestsellers)} products returned")
    
    def test_get_instamed_categories(self, api_client):
        """Test GET /api/instamed/categories returns categories with counts"""
        response = api_client.get(f"{BASE_URL}/api/instamed/categories")
        assert response.status_code == 200
        
        categories = response.json()
        assert isinstance(categories, list)
        assert len(categories) > 0, "No categories found"
        
        # Verify structure
        for cat in categories:
            assert "name" in cat
            assert "count" in cat
            assert "icon" in cat
            assert cat["count"] >= 0
        
        print(f"✓ GET /api/instamed/categories: {len(categories)} categories with counts")

# ============ Conversations API ============

class TestConversationsAPI:
    """Test doctor-patient conversation endpoints"""
    
    def test_get_conversations(self, api_client):
        """Test GET /api/conversations returns seeded conversations"""
        user_id = "default_user"
        
        response = api_client.get(f"{BASE_URL}/api/conversations?user_id={user_id}")
        assert response.status_code == 200
        
        conversations = response.json()
        assert isinstance(conversations, list)
        # Based on seed data, should have 4 conversations for default_user
        assert len(conversations) >= 4, f"Expected at least 4 seeded conversations, got {len(conversations)}"
        
        # Verify structure
        for convo in conversations:
            assert "id" in convo
            assert "doctor_id" in convo
            assert "doctor_name" in convo
            assert "last_message" in convo
            assert "updated_at" in convo
            assert "unread_count" in convo
            assert "participants" in convo
            assert user_id in convo["participants"]
        
        print(f"✓ GET /api/conversations: {len(conversations)} conversations returned")
    
    def test_get_conversation_messages(self, api_client):
        """Test GET /api/conversations/{id}/messages returns messages"""
        user_id = "default_user"
        
        # First get conversations
        convos_response = api_client.get(f"{BASE_URL}/api/conversations?user_id={user_id}")
        conversations = convos_response.json()
        
        if len(conversations) == 0:
            pytest.skip("No conversations available to test messages")
            return
        
        conversation_id = conversations[0]["id"]
        
        # Get messages
        response = api_client.get(f"{BASE_URL}/api/conversations/{conversation_id}/messages")
        assert response.status_code == 200
        
        messages = response.json()
        assert isinstance(messages, list)
        # Based on seed data, each conversation should have messages
        assert len(messages) > 0, "Expected messages in seeded conversation"
        
        # Verify message structure
        for msg in messages:
            assert "id" in msg
            assert "conversation_id" in msg
            assert "sender_id" in msg
            assert "sender_name" in msg
            assert "sender_type" in msg
            assert "content" in msg
            assert "message_type" in msg
            assert "timestamp" in msg
            assert msg["conversation_id"] == conversation_id
        
        print(f"✓ GET /api/conversations/{conversation_id}/messages: {len(messages)} messages returned")
    
    def test_get_messages_with_period_filter(self, api_client):
        """Test GET /api/conversations/{id}/messages?period=today filters messages"""
        user_id = "default_user"
        
        # Get a conversation
        convos_response = api_client.get(f"{BASE_URL}/api/conversations?user_id={user_id}")
        conversations = convos_response.json()
        
        if len(conversations) == 0:
            pytest.skip("No conversations to test")
            return
        
        conversation_id = conversations[0]["id"]
        
        # Test period filters
        for period in ["today", "week", "month"]:
            response = api_client.get(f"{BASE_URL}/api/conversations/{conversation_id}/messages?period={period}")
            assert response.status_code == 200
            messages = response.json()
            assert isinstance(messages, list)
            print(f"✓ GET /api/conversations/{conversation_id}/messages?period={period}: {len(messages)} messages")
    
    def test_send_conversation_message(self, api_client):
        """Test POST /api/conversations/message sends and persists message"""
        user_id = "default_user"
        
        # Get a conversation
        convos_response = api_client.get(f"{BASE_URL}/api/conversations?user_id={user_id}")
        conversations = convos_response.json()
        
        if len(conversations) == 0:
            pytest.skip("No conversations to test")
            return
        
        conversation_id = conversations[0]["id"]
        
        # Send a message
        payload = {
            "conversation_id": conversation_id,
            "sender_id": user_id,
            "sender_name": "Test User",
            "sender_type": "user",
            "content": "TEST_This is a test message from pytest",
            "message_type": "text",
            "file_name": ""
        }
        
        response = api_client.post(f"{BASE_URL}/api/conversations/message", json=payload)
        assert response.status_code == 200
        
        data = response.json()
        assert "id" in data
        assert data["content"] == payload["content"]
        assert data["conversation_id"] == conversation_id
        assert data["sender_type"] == "user"
        msg_id = data["id"]
        
        print(f"✓ POST /api/conversations/message: Message {msg_id} sent")
        
        # Verify message appears in GET
        get_response = api_client.get(f"{BASE_URL}/api/conversations/{conversation_id}/messages")
        messages = get_response.json()
        assert any(m["id"] == msg_id for m in messages), "Sent message not found in conversation"
        print(f"✓ Verified message persisted in conversation")
    
    def test_send_message_with_attachment(self, api_client):
        """Test sending image/file attachments"""
        user_id = "default_user"
        
        # Get a conversation
        convos_response = api_client.get(f"{BASE_URL}/api/conversations?user_id={user_id}")
        conversations = convos_response.json()
        
        if len(conversations) == 0:
            pytest.skip("No conversations to test")
            return
        
        conversation_id = conversations[0]["id"]
        
        # Send image attachment
        payload = {
            "conversation_id": conversation_id,
            "sender_id": user_id,
            "sender_name": "Test User",
            "sender_type": "user",
            "content": "Shared a photo",
            "message_type": "image",
            "file_name": "test_image.jpg"
        }
        
        response = api_client.post(f"{BASE_URL}/api/conversations/message", json=payload)
        assert response.status_code == 200
        
        data = response.json()
        assert data["message_type"] == "image"
        assert data["file_name"] == "test_image.jpg"
        print(f"✓ POST /api/conversations/message: Image attachment sent")
    
    def test_create_new_conversation(self, api_client):
        """Test POST /api/conversations/create creates new conversation"""
        user_id = "test_new_conversation_user"
        doctor_id = "test_doctor_999"
        doctor_name = "Dr. Test New Convo"
        
        payload = {
            "doctor_id": doctor_id,
            "doctor_name": doctor_name,
            "user_id": user_id,
            "user_name": "Test User New"
        }
        
        response = api_client.post(f"{BASE_URL}/api/conversations/create", params=payload)
        assert response.status_code == 200
        
        data = response.json()
        assert "id" in data
        assert data["doctor_id"] == doctor_id
        assert data["doctor_name"] == doctor_name
        assert data["user_id"] == user_id
        assert user_id in data["participants"]
        assert doctor_id in data["participants"]
        convo_id = data["id"]
        
        print(f"✓ POST /api/conversations/create: Created conversation {convo_id}")
        
        # Verify conversation appears in user's list
        get_response = api_client.get(f"{BASE_URL}/api/conversations?user_id={user_id}")
        conversations = get_response.json()
        assert any(c["id"] == convo_id for c in conversations)
        print(f"✓ Verified conversation appears in user's conversation list")
    
    def test_create_conversation_duplicate(self, api_client):
        """Test creating conversation with same participants returns existing one"""
        user_id = "test_duplicate_convo_user"
        doctor_id = "test_doctor_duplicate"
        
        payload = {
            "doctor_id": doctor_id,
            "doctor_name": "Dr. Duplicate Test",
            "user_id": user_id,
            "user_name": "Test User"
        }
        
        # Create first conversation
        response1 = api_client.post(f"{BASE_URL}/api/conversations/create", params=payload)
        assert response1.status_code == 200
        convo1 = response1.json()
        
        # Try to create again with same participants
        response2 = api_client.post(f"{BASE_URL}/api/conversations/create", params=payload)
        assert response2.status_code == 200
        convo2 = response2.json()
        
        # Should return same conversation
        assert convo1["id"] == convo2["id"]
        print(f"✓ POST /api/conversations/create: Duplicate returns existing conversation")

# ============ Cleanup ============

@pytest.fixture(scope="session", autouse=True)
def cleanup_test_data(request):
    """Clean up test data after all tests"""
    def finalizer():
        print("\n✓ All Iteration 3 API tests completed")
    request.addfinalizer(finalizer)
