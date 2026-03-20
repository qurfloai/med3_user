from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ---- Models ----

class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    phone: str = ""
    role: str = "user"  # user, doctor, vendor

class UserLogin(BaseModel):
    email: str
    password: str

class OTPVerify(BaseModel):
    phone: str
    otp: str
    user_id: str = ""

class OTPRequest(BaseModel):
    phone: str
    user_id: str = ""

class Medicine(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    generic_name: str = ""
    category: str = ""
    price: float = 0
    discount_percent: int = 0
    manufacturer: str = ""
    description: str = ""
    in_stock: bool = True
    requires_prescription: bool = False
    image_url: str = ""

class Doctor(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    specialty: str
    experience_years: int = 0
    rating: float = 4.5
    consultation_fee: float = 0
    available_slots: List[str] = []
    hospital: str = ""
    image_url: str = ""
    languages: List[str] = ["English"]
    is_available: bool = True

class AppointmentCreate(BaseModel):
    doctor_id: str
    doctor_name: str
    specialty: str
    date: str
    time_slot: str
    reason: str = ""
    user_id: str = "default_user"

class Appointment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    doctor_id: str
    doctor_name: str
    specialty: str
    date: str
    time_slot: str
    reason: str = ""
    user_id: str = "default_user"
    status: str = "confirmed"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class CartItem(BaseModel):
    medicine_id: str
    name: str
    price: float
    quantity: int = 1
    image_url: str = ""

class CartUpdate(BaseModel):
    user_id: str = "default_user"
    items: List[CartItem]

class OrderCreate(BaseModel):
    user_id: str = "default_user"
    items: List[CartItem]
    total: float
    address: str = ""
    is_instamed: bool = False
    order_source: str = "normal"  # "normal" or "minto_med"

class ChatMessage(BaseModel):
    message: str
    session_id: str = "default"

class HealthRecord(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str = "default_user"
    title: str
    record_type: str = "prescription"
    doctor_name: str = ""
    date: str = ""
    notes: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class AddressCreate(BaseModel):
    user_id: str = "default_user"
    label: str = "Home"
    full_address: str
    city: str = ""
    state: str = ""
    pincode: str = ""
    lat: float = 0
    lng: float = 0
    is_default: bool = False

class WalletTopUp(BaseModel):
    user_id: str = "default_user"
    amount: float
    method: str = "card"  # card, upi, bank

class SavedPaymentMethod(BaseModel):
    user_id: str = "default_user"
    method_type: str  # card, upi
    card_last4: str = ""
    card_brand: str = ""
    upi_id: str = ""
    is_default: bool = False

# ---- Auth Routes ----

@api_router.post("/auth/register")
async def register(user: UserRegister):
    existing = await db.users.find_one({"email": user.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    initials = "".join([n[0].upper() for n in user.name.split()[:2]])
    user_doc = {
        "id": user_id,
        "name": user.name,
        "email": user.email,
        "password": user.password,
        "phone": user.phone,
        "role": user.role,
        "avatar_initials": initials,
        "phone_verified": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    # Create wallet
    await db.wallets.insert_one({"user_id": user_id, "balance": 0, "transactions": []})
    return {"id": user_id, "name": user.name, "email": user.email, "phone": user.phone, "role": user.role, "avatar_initials": initials, "phone_verified": False}

@api_router.post("/auth/login")
async def login(creds: UserLogin):
    user = await db.users.find_one({"email": creds.email, "password": creds.password}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"id": user["id"], "name": user["name"], "email": user["email"], "phone": user.get("phone", ""), "role": user.get("role", "user"), "avatar_initials": user.get("avatar_initials", ""), "phone_verified": user.get("phone_verified", False)}

@api_router.post("/auth/send-otp")
async def send_otp(req: OTPRequest):
    otp = str(random.randint(1000, 9999))
    await db.otps.update_one(
        {"phone": req.phone},
        {"$set": {"otp": otp, "created_at": datetime.now(timezone.utc).isoformat(), "user_id": req.user_id}},
        upsert=True
    )
    logger.info(f"OTP for {req.phone}: {otp}")
    return {"message": "OTP sent successfully", "otp_hint": otp}

@api_router.post("/auth/verify-otp")
async def verify_otp(req: OTPVerify):
    stored = await db.otps.find_one({"phone": req.phone}, {"_id": 0})
    if not stored or stored["otp"] != req.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    if req.user_id:
        await db.users.update_one({"id": req.user_id}, {"$set": {"phone_verified": True}})
    await db.otps.delete_one({"phone": req.phone})
    return {"message": "Phone verified successfully", "verified": True}

@api_router.get("/auth/user/{user_id}")
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ---- Medicines Routes ----

@api_router.get("/medicines")
async def get_medicines(search: str = "", category: str = ""):
    query = {}
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    if category and category != "All":
        query["category"] = category
    medicines = await db.medicines.find(query, {"_id": 0}).to_list(100)
    return medicines

@api_router.get("/medicines/categories")
async def get_categories():
    categories = await db.medicines.distinct("category")
    return ["All"] + categories

@api_router.get("/medicines/{medicine_id}")
async def get_medicine(medicine_id: str):
    med = await db.medicines.find_one({"id": medicine_id}, {"_id": 0})
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")
    return med

# ---- Doctors Routes ----

@api_router.get("/doctors")
async def get_doctors(search: str = "", specialty: str = ""):
    query = {}
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    if specialty and specialty != "All":
        query["specialty"] = specialty
    doctors = await db.doctors.find(query, {"_id": 0}).to_list(100)
    return doctors

@api_router.get("/doctors/specialties")
async def get_specialties():
    specialties = await db.doctors.distinct("specialty")
    return ["All"] + specialties

@api_router.get("/doctors/{doctor_id}")
async def get_doctor(doctor_id: str):
    doc = await db.doctors.find_one({"id": doctor_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doc

# ---- Appointments Routes ----

@api_router.post("/appointments")
async def create_appointment(appt: AppointmentCreate):
    appt_obj = Appointment(**appt.dict())
    await db.appointments.insert_one(appt_obj.dict())
    return appt_obj.dict()

@api_router.get("/appointments")
async def get_appointments(user_id: str = "default_user"):
    appts = await db.appointments.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    return appts

@api_router.delete("/appointments/{appointment_id}")
async def cancel_appointment(appointment_id: str):
    result = await db.appointments.update_one({"id": appointment_id}, {"$set": {"status": "cancelled"}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Appointment cancelled"}

# ---- Cart Routes ----

@api_router.get("/cart")
async def get_cart(user_id: str = "default_user"):
    cart = await db.carts.find_one({"user_id": user_id}, {"_id": 0})
    if not cart:
        return {"user_id": user_id, "items": []}
    return cart

@api_router.post("/cart")
async def update_cart(cart: CartUpdate):
    await db.carts.update_one(
        {"user_id": cart.user_id},
        {"$set": {"items": [item.dict() for item in cart.items]}},
        upsert=True
    )
    return {"message": "Cart updated", "items": [item.dict() for item in cart.items]}

# ---- Orders Routes ----

@api_router.post("/orders")
async def create_order(order: OrderCreate):
    order_id = str(uuid.uuid4())
    order_doc = {
        "id": order_id,
        "user_id": order.user_id,
        "items": [item.dict() for item in order.items],
        "total": order.total,
        "address": order.address,
        "is_instamed": order.is_instamed,
        "order_source": order.order_source,
        "status": "confirmed",
        "delivery_type": "InstaMed Express" if order.is_instamed else "Standard",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.orders.insert_one(order_doc)
    await db.carts.delete_one({"user_id": order.user_id})
    return {"id": order_id, "status": "confirmed", "delivery_type": order_doc["delivery_type"]}

@api_router.get("/orders")
async def get_orders(user_id: str = "default_user", source: str = "", period: str = ""):
    query: dict = {"user_id": user_id}
    if source and source != "all":
        query["order_source"] = source
    if period:
        now = datetime.now(timezone.utc)
        if period == "today":
            cutoff = now.replace(hour=0, minute=0, second=0, microsecond=0)
        elif period == "week":
            cutoff = now - timedelta(days=7)
        elif period == "month":
            cutoff = now - timedelta(days=30)
        else:
            cutoff = None
        if cutoff:
            query["created_at"] = {"$gte": cutoff.isoformat()}
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return orders

# ---- Address Routes ----

@api_router.get("/addresses")
async def get_addresses(user_id: str = "default_user"):
    addresses = await db.addresses.find({"user_id": user_id}, {"_id": 0}).to_list(10)
    return addresses

@api_router.post("/addresses")
async def create_address(addr: AddressCreate):
    count = await db.addresses.count_documents({"user_id": addr.user_id})
    if count >= 5:
        raise HTTPException(status_code=400, detail="Maximum 5 addresses allowed")
    addr_id = str(uuid.uuid4())
    if addr.is_default:
        await db.addresses.update_many({"user_id": addr.user_id}, {"$set": {"is_default": False}})
    elif count == 0:
        addr.is_default = True
    addr_doc = {"id": addr_id, **addr.dict()}
    await db.addresses.insert_one(addr_doc)
    return {k: v for k, v in addr_doc.items() if k != "_id"}

@api_router.put("/addresses/{address_id}/default")
async def set_default_address(address_id: str, user_id: str = "default_user"):
    await db.addresses.update_many({"user_id": user_id}, {"$set": {"is_default": False}})
    await db.addresses.update_one({"id": address_id}, {"$set": {"is_default": True}})
    return {"message": "Default address updated"}

@api_router.delete("/addresses/{address_id}")
async def delete_address(address_id: str):
    await db.addresses.delete_one({"id": address_id})
    return {"message": "Address deleted"}

# ---- Wallet Routes ----

@api_router.get("/wallet")
async def get_wallet(user_id: str = "default_user"):
    wallet = await db.wallets.find_one({"user_id": user_id}, {"_id": 0})
    if not wallet:
        wallet = {"user_id": user_id, "balance": 0, "transactions": []}
        await db.wallets.insert_one(wallet)
        wallet.pop("_id", None)
    return wallet

@api_router.post("/wallet/topup")
async def topup_wallet(topup: WalletTopUp):
    txn = {
        "id": str(uuid.uuid4()),
        "amount": topup.amount,
        "type": "credit",
        "method": topup.method,
        "description": f"Wallet top-up via {topup.method}",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    await db.wallets.update_one(
        {"user_id": topup.user_id},
        {"$inc": {"balance": topup.amount}, "$push": {"transactions": {"$each": [txn], "$position": 0}}},
        upsert=True
    )
    wallet = await db.wallets.find_one({"user_id": topup.user_id}, {"_id": 0})
    return wallet

@api_router.get("/wallet/transactions")
async def get_transactions(user_id: str = "default_user"):
    wallet = await db.wallets.find_one({"user_id": user_id}, {"_id": 0})
    if not wallet:
        return []
    return wallet.get("transactions", [])

# ---- Saved Payment Methods ----

@api_router.get("/payment-methods")
async def get_payment_methods(user_id: str = "default_user"):
    methods = await db.payment_methods.find({"user_id": user_id}, {"_id": 0}).to_list(10)
    return methods

@api_router.post("/payment-methods")
async def add_payment_method(pm: SavedPaymentMethod):
    pm_id = str(uuid.uuid4())
    pm_doc = {"id": pm_id, **pm.dict()}
    await db.payment_methods.insert_one(pm_doc)
    return {k: v for k, v in pm_doc.items() if k != "_id"}

@api_router.delete("/payment-methods/{method_id}")
async def delete_payment_method(method_id: str):
    await db.payment_methods.delete_one({"id": method_id})
    return {"message": "Payment method deleted"}

# ---- Health Records ----

@api_router.post("/health-records")
async def create_health_record(record: HealthRecord):
    await db.health_records.insert_one(record.dict())
    return record.dict()

@api_router.get("/health-records")
async def get_health_records(user_id: str = "default_user"):
    records = await db.health_records.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    return records

# ---- AskNursy AI Chat ----

@api_router.post("/chat")
async def chat_with_nursy(msg: ChatMessage):
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=msg.session_id,
            system_message="""You are AskNursy, a friendly and knowledgeable virtual health assistant. 
You help users with general health questions, medicine info, symptoms, diet tips, and wellness advice.
Always remind users to consult a doctor for serious concerns. Keep responses concise and empathetic."""
        )
        chat.with_model("anthropic", "claude-sonnet-4-5-20250929")
        user_message = UserMessage(text=msg.message)
        response = await chat.send_message(user_message)
        await db.chat_history.insert_one({"session_id": msg.session_id, "user_message": msg.message, "ai_response": response, "timestamp": datetime.now(timezone.utc).isoformat()})
        return {"response": response}
    except Exception as e:
        logger.error(f"Chat error: {e}")
        return {"response": "I'm sorry, I'm having trouble connecting right now. Please try again."}

@api_router.get("/chat/history")
async def get_chat_history(session_id: str = "default"):
    history = await db.chat_history.find({"session_id": session_id}, {"_id": 0}).sort("timestamp", 1).to_list(50)
    return history

# ---- Order Tracking / Map ----

@api_router.get("/orders/{order_id}/tracking")
async def get_order_tracking(order_id: str):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    now = datetime.now(timezone.utc)
    steps = [
        {"label": "Order Confirmed", "done": True, "time": (now - timedelta(minutes=20)).isoformat()},
        {"label": "Being Prepared", "done": True, "time": (now - timedelta(minutes=15)).isoformat()},
        {"label": "Out for Delivery", "done": True, "time": (now - timedelta(minutes=8)).isoformat()},
        {"label": "Arriving Soon", "done": False, "time": None},
        {"label": "Delivered", "done": False, "time": None},
    ]
    driver = {
        "name": "Raj Kumar",
        "vehicle": "Honda Activa - MH02AB1234",
        "phone": "+91 98765 43210",
        "eta_minutes": random.randint(8, 25),
    }
    is_instamed = order.get("is_instamed", False) if order else False
    return {"order_id": order_id, "steps": steps, "driver": driver, "is_instamed": is_instamed}

# ---- SOS / Emergency ----

@api_router.post("/sos")
async def trigger_sos(user_id: str = "default_user", lat: float = 0, lng: float = 0):
    sos_id = str(uuid.uuid4())
    sos_doc = {
        "id": sos_id,
        "user_id": user_id,
        "lat": lat,
        "lng": lng,
        "status": "dispatched",
        "ambulance_eta": 8,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.sos_requests.insert_one(sos_doc)
    return {"id": sos_id, "status": "dispatched", "ambulance_eta": 8, "message": "Ambulance dispatched! ETA: 8 minutes"}

# ---- Doctor-Patient Conversations ----

class ConversationMessage(BaseModel):
    conversation_id: str
    sender_id: str
    sender_name: str
    sender_type: str = "user"  # user or doctor
    content: str
    message_type: str = "text"  # text, image, file
    file_name: str = ""

@api_router.get("/conversations")
async def get_conversations(user_id: str = "default_user"):
    convos = await db.conversations.find({"participants": user_id}, {"_id": 0}).sort("updated_at", -1).to_list(50)
    return convos

@api_router.get("/conversations/{conversation_id}/messages")
async def get_conversation_messages(conversation_id: str, period: str = ""):
    query: dict = {"conversation_id": conversation_id}
    if period:
        now = datetime.now(timezone.utc)
        if period == "today":
            cutoff = now.replace(hour=0, minute=0, second=0, microsecond=0)
        elif period == "week":
            cutoff = now - timedelta(days=7)
        elif period == "month":
            cutoff = now - timedelta(days=30)
        else:
            cutoff = None
        if cutoff:
            query["timestamp"] = {"$gte": cutoff.isoformat()}
    messages = await db.messages.find(query, {"_id": 0}).sort("timestamp", 1).to_list(200)
    return messages

@api_router.post("/conversations/message")
async def send_conversation_message(msg: ConversationMessage):
    msg_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    msg_doc = {
        "id": msg_id,
        "conversation_id": msg.conversation_id,
        "sender_id": msg.sender_id,
        "sender_name": msg.sender_name,
        "sender_type": msg.sender_type,
        "content": msg.content,
        "message_type": msg.message_type,
        "file_name": msg.file_name,
        "timestamp": now,
        "read": False
    }
    await db.messages.insert_one(msg_doc)
    preview = msg.content[:50] if msg.message_type == "text" else f"[{msg.message_type}] {msg.file_name}"
    await db.conversations.update_one(
        {"id": msg.conversation_id},
        {"$set": {"last_message": preview, "updated_at": now, "last_sender": msg.sender_name}},
    )
    return {k: v for k, v in msg_doc.items() if k != "_id"}

@api_router.post("/conversations/create")
async def create_conversation(doctor_id: str = "", doctor_name: str = "", user_id: str = "default_user", user_name: str = "User"):
    existing = await db.conversations.find_one({"participants": {"$all": [user_id, doctor_id]}}, {"_id": 0})
    if existing:
        return existing
    convo_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    convo = {
        "id": convo_id,
        "participants": [user_id, doctor_id],
        "doctor_id": doctor_id,
        "doctor_name": doctor_name,
        "user_id": user_id,
        "user_name": user_name,
        "last_message": "Start a conversation",
        "last_sender": "",
        "updated_at": now,
        "created_at": now,
        "unread_count": 0
    }
    await db.conversations.insert_one(convo)
    return {k: v for k, v in convo.items() if k != "_id"}

# ---- InstaMed / Flash Deals ----

@api_router.get("/instamed/deals")
async def get_flash_deals():
    deals = await db.medicines.find({"discount_percent": {"$gte": 15}}, {"_id": 0}).to_list(20)
    return deals

@api_router.get("/instamed/bestsellers")
async def get_bestsellers():
    meds = await db.medicines.find({"in_stock": True}, {"_id": 0}).to_list(10)
    return meds

@api_router.get("/instamed/categories")
async def get_instamed_categories():
    categories = await db.medicines.distinct("category")
    cat_list = []
    icons = {"Pain Relief": "bandage", "Antibiotics": "shield-checkmark", "Allergy": "flower", "Digestive Health": "nutrition", "Diabetes": "pulse", "Vitamins": "sunny", "Heart Health": "heart"}
    for c in categories:
        count = await db.medicines.count_documents({"category": c})
        cat_list.append({"name": c, "count": count, "icon": icons.get(c, "medical")})
    return cat_list

# ---- Medicine Reminders ----

class ReminderCreate(BaseModel):
    user_id: str = "default_user"
    medicine_name: str
    dosage: str = ""
    frequency: str = "Daily"
    meal_timing: str = "After Meal"
    time: str = "08:00"
    enabled: bool = True

@api_router.get("/reminders")
async def get_reminders(user_id: str = "default_user"):
    reminders = await db.reminders.find({"user_id": user_id}, {"_id": 0}).to_list(50)
    return reminders

@api_router.post("/reminders")
async def create_reminder(reminder: ReminderCreate):
    r_id = str(uuid.uuid4())
    r_doc = {"id": r_id, **reminder.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    await db.reminders.insert_one(r_doc)
    return {k: v for k, v in r_doc.items() if k != "_id"}

@api_router.put("/reminders/{reminder_id}/toggle")
async def toggle_reminder(reminder_id: str, enabled: bool = True):
    await db.reminders.update_one({"id": reminder_id}, {"$set": {"enabled": enabled}})
    return {"message": "Reminder updated"}

@api_router.delete("/reminders/{reminder_id}")
async def delete_reminder(reminder_id: str):
    await db.reminders.delete_one({"id": reminder_id})
    return {"message": "Reminder deleted"}

# ---- Seed Data ----

@api_router.post("/seed")
async def seed_data():
    existing_meds = await db.medicines.count_documents({})
    if existing_meds > 0:
        return {"message": "Data already seeded"}

    medicines = [
        {"id": str(uuid.uuid4()), "name": "Paracetamol 500mg", "generic_name": "Acetaminophen", "category": "Pain Relief", "price": 3.99, "discount_percent": 15, "manufacturer": "HealthCorp", "description": "Effective pain reliever and fever reducer", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Amoxicillin 250mg", "generic_name": "Amoxicillin", "category": "Antibiotics", "price": 12.50, "discount_percent": 10, "manufacturer": "MedPharm", "description": "Broad-spectrum antibiotic", "in_stock": True, "requires_prescription": True, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Cetirizine 10mg", "generic_name": "Cetirizine HCl", "category": "Allergy", "price": 5.99, "discount_percent": 20, "manufacturer": "AllergyFree", "description": "Non-drowsy antihistamine", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Omeprazole 20mg", "generic_name": "Omeprazole", "category": "Digestive Health", "price": 8.75, "discount_percent": 12, "manufacturer": "GastroMed", "description": "Proton pump inhibitor for acid reflux", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Metformin 500mg", "generic_name": "Metformin HCl", "category": "Diabetes", "price": 6.50, "discount_percent": 18, "manufacturer": "DiabeCare", "description": "First-line treatment for type 2 diabetes", "in_stock": True, "requires_prescription": True, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Vitamin D3 1000IU", "generic_name": "Cholecalciferol", "category": "Vitamins", "price": 9.99, "discount_percent": 25, "manufacturer": "VitaHealth", "description": "Essential vitamin for bone health", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Ibuprofen 400mg", "generic_name": "Ibuprofen", "category": "Pain Relief", "price": 4.50, "discount_percent": 10, "manufacturer": "PainAway", "description": "Anti-inflammatory pain reliever", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Amlodipine 5mg", "generic_name": "Amlodipine Besylate", "category": "Heart Health", "price": 7.25, "discount_percent": 15, "manufacturer": "CardioPharm", "description": "Calcium channel blocker", "in_stock": True, "requires_prescription": True, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Loratadine 10mg", "generic_name": "Loratadine", "category": "Allergy", "price": 6.00, "discount_percent": 22, "manufacturer": "AllergyFree", "description": "24-hour allergy relief", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Omega-3 Fish Oil", "generic_name": "EPA/DHA", "category": "Vitamins", "price": 14.99, "discount_percent": 30, "manufacturer": "NutraCare", "description": "Heart-healthy omega-3", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Azithromycin 500mg", "generic_name": "Azithromycin", "category": "Antibiotics", "price": 15.00, "discount_percent": 8, "manufacturer": "MedPharm", "description": "Macrolide antibiotic", "in_stock": True, "requires_prescription": True, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Multivitamin Complex", "generic_name": "Multi Vitamins", "category": "Vitamins", "price": 11.50, "discount_percent": 20, "manufacturer": "VitaHealth", "description": "Complete daily multivitamin", "in_stock": True, "requires_prescription": False, "image_url": ""},
    ]

    doctors = [
        {"id": str(uuid.uuid4()), "name": "Dr. Sarah Johnson", "specialty": "General Physician", "experience_years": 12, "rating": 4.8, "consultation_fee": 30.0, "available_slots": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"], "hospital": "City Medical Center", "image_url": "", "languages": ["English", "Spanish"], "is_available": True},
        {"id": str(uuid.uuid4()), "name": "Dr. Michael Chen", "specialty": "Cardiologist", "experience_years": 18, "rating": 4.9, "consultation_fee": 75.0, "available_slots": ["09:00", "10:30", "14:00", "15:30"], "hospital": "Heart & Vascular Institute", "image_url": "", "languages": ["English", "Mandarin"], "is_available": True},
        {"id": str(uuid.uuid4()), "name": "Dr. Emily Parker", "specialty": "Dermatologist", "experience_years": 8, "rating": 4.7, "consultation_fee": 50.0, "available_slots": ["10:00", "11:00", "13:00", "14:00", "16:00"], "hospital": "SkinCare Clinic", "image_url": "", "languages": ["English"], "is_available": True},
        {"id": str(uuid.uuid4()), "name": "Dr. Raj Patel", "specialty": "Pediatrician", "experience_years": 15, "rating": 4.9, "consultation_fee": 40.0, "available_slots": ["08:00", "09:00", "10:00", "11:00", "15:00"], "hospital": "Children's Wellness Center", "image_url": "", "languages": ["English", "Hindi"], "is_available": True},
        {"id": str(uuid.uuid4()), "name": "Dr. Lisa Thompson", "specialty": "Orthopedic", "experience_years": 20, "rating": 4.8, "consultation_fee": 65.0, "available_slots": ["09:00", "11:00", "14:00", "16:00"], "hospital": "Bone & Joint Hospital", "image_url": "", "languages": ["English"], "is_available": False},
        {"id": str(uuid.uuid4()), "name": "Dr. Amanda Willis", "specialty": "Gynecologist", "experience_years": 14, "rating": 4.8, "consultation_fee": 55.0, "available_slots": ["09:00", "10:00", "11:30", "14:00", "15:00"], "hospital": "Women's Health Center", "image_url": "", "languages": ["English", "French"], "is_available": True},
        {"id": str(uuid.uuid4()), "name": "Dr. James Morrison", "specialty": "Neurologist", "experience_years": 22, "rating": 4.9, "consultation_fee": 85.0, "available_slots": ["10:00", "11:30", "14:30", "16:00"], "hospital": "Neuro Sciences Institute", "image_url": "", "languages": ["English"], "is_available": True},
        {"id": str(uuid.uuid4()), "name": "Dr. Priya Sharma", "specialty": "General Physician", "experience_years": 10, "rating": 4.6, "consultation_fee": 25.0, "available_slots": ["08:00", "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"], "hospital": "HealthFirst Clinic", "image_url": "", "languages": ["English", "Hindi", "Telugu"], "is_available": True},
    ]

    await db.medicines.insert_many(medicines)
    await db.doctors.insert_many(doctors)

    # Seed sample conversations
    now = datetime.now(timezone.utc)
    convos = []
    for i, doc in enumerate(doctors[:4]):
        convo_id = str(uuid.uuid4())
        msgs_ago = [12, 3, 1, 5]
        last_msgs = ["Thank you doctor, I'll follow the prescription", "When should I come for the follow-up?", "Is it normal to feel dizzy after the medication?", "Got it, I'll take the tablets after meals"]
        convo = {
            "id": convo_id,
            "participants": ["default_user", doc["id"]],
            "doctor_id": doc["id"],
            "doctor_name": doc["name"],
            "user_id": "default_user",
            "user_name": "User",
            "last_message": last_msgs[i],
            "last_sender": "User",
            "updated_at": (now - timedelta(hours=msgs_ago[i])).isoformat(),
            "created_at": (now - timedelta(days=i+1)).isoformat(),
            "unread_count": i if i < 3 else 0
        }
        convos.append(convo)
        # Seed some messages
        sample_messages = [
            {"id": str(uuid.uuid4()), "conversation_id": convo_id, "sender_id": doc["id"], "sender_name": doc["name"], "sender_type": "doctor", "content": f"Hello! How can I help you today?", "message_type": "text", "file_name": "", "timestamp": (now - timedelta(hours=msgs_ago[i]+2)).isoformat(), "read": True},
            {"id": str(uuid.uuid4()), "conversation_id": convo_id, "sender_id": "default_user", "sender_name": "User", "sender_type": "user", "content": "Hi doctor, I've been having some concerns about my health.", "message_type": "text", "file_name": "", "timestamp": (now - timedelta(hours=msgs_ago[i]+1)).isoformat(), "read": True},
            {"id": str(uuid.uuid4()), "conversation_id": convo_id, "sender_id": doc["id"], "sender_name": doc["name"], "sender_type": "doctor", "content": "I understand. Could you describe your symptoms in detail?", "message_type": "text", "file_name": "", "timestamp": (now - timedelta(hours=msgs_ago[i])).isoformat(), "read": True},
            {"id": str(uuid.uuid4()), "conversation_id": convo_id, "sender_id": "default_user", "sender_name": "User", "sender_type": "user", "content": last_msgs[i], "message_type": "text", "file_name": "", "timestamp": (now - timedelta(minutes=msgs_ago[i]*10)).isoformat(), "read": False},
        ]
        await db.messages.insert_many(sample_messages)
    await db.conversations.insert_many(convos)

    return {"message": "Seed data created", "medicines": len(medicines), "doctors": len(doctors), "conversations": len(convos)}

@api_router.get("/")
async def root():
    return {"message": "QureFlo API", "version": "3.0.0"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await seed_data()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
