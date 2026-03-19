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
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ---- Models ----

class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    phone: str = ""

class UserLogin(BaseModel):
    email: str
    password: str

class UserProfile(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    avatar_initials: str = ""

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
        "avatar_initials": initials,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    return {"id": user_id, "name": user.name, "email": user.email, "phone": user.phone, "avatar_initials": initials}

@api_router.post("/auth/login")
async def login(creds: UserLogin):
    user = await db.users.find_one({"email": creds.email, "password": creds.password}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"id": user["id"], "name": user["name"], "email": user["email"], "phone": user.get("phone", ""), "avatar_initials": user.get("avatar_initials", "")}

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
        "status": "confirmed",
        "delivery_type": "InstaMed Express" if order.is_instamed else "Standard",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.orders.insert_one(order_doc)
    await db.carts.delete_one({"user_id": order.user_id})
    return {"id": order_id, "status": "confirmed", "delivery_type": order_doc["delivery_type"]}

@api_router.get("/orders")
async def get_orders(user_id: str = "default_user"):
    orders = await db.orders.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return orders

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
You help users with:
- General health questions and wellness tips
- Medicine information (uses, side effects, dosage guidance)
- Understanding symptoms (always recommend consulting a doctor for serious concerns)
- Diet and nutrition advice
- Exercise and fitness tips
- Mental health awareness

IMPORTANT: Always remind users to consult a qualified healthcare professional for serious medical concerns. 
You are NOT a replacement for professional medical advice.
Keep responses concise, helpful, and empathetic. Use simple language."""
        )
        chat.with_model("anthropic", "claude-sonnet-4-5-20250929")
        user_message = UserMessage(text=msg.message)
        response = await chat.send_message(user_message)
        
        # Store in DB
        chat_doc = {
            "session_id": msg.session_id,
            "user_message": msg.message,
            "ai_response": response,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await db.chat_history.insert_one(chat_doc)
        
        return {"response": response}
    except Exception as e:
        print(f"Chat error: {e}")
        return {"response": "I'm sorry, I'm having trouble connecting right now. Please try again in a moment."}

@api_router.get("/chat/history")
async def get_chat_history(session_id: str = "default"):
    history = await db.chat_history.find({"session_id": session_id}, {"_id": 0}).sort("timestamp", 1).to_list(50)
    return history

# ---- Seed Data ----

@api_router.post("/seed")
async def seed_data():
    # Check if already seeded
    existing_meds = await db.medicines.count_documents({})
    if existing_meds > 0:
        return {"message": "Data already seeded"}

    medicines = [
        {"id": str(uuid.uuid4()), "name": "Paracetamol 500mg", "generic_name": "Acetaminophen", "category": "Pain Relief", "price": 3.99, "discount_percent": 15, "manufacturer": "HealthCorp", "description": "Effective pain reliever and fever reducer", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Amoxicillin 250mg", "generic_name": "Amoxicillin", "category": "Antibiotics", "price": 12.50, "discount_percent": 10, "manufacturer": "MedPharm", "description": "Broad-spectrum antibiotic for bacterial infections", "in_stock": True, "requires_prescription": True, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Cetirizine 10mg", "generic_name": "Cetirizine HCl", "category": "Allergy", "price": 5.99, "discount_percent": 20, "manufacturer": "AllergyFree", "description": "Non-drowsy antihistamine for allergy relief", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Omeprazole 20mg", "generic_name": "Omeprazole", "category": "Digestive Health", "price": 8.75, "discount_percent": 12, "manufacturer": "GastroMed", "description": "Proton pump inhibitor for acid reflux", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Metformin 500mg", "generic_name": "Metformin HCl", "category": "Diabetes", "price": 6.50, "discount_percent": 18, "manufacturer": "DiabeCare", "description": "First-line treatment for type 2 diabetes", "in_stock": True, "requires_prescription": True, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Vitamin D3 1000IU", "generic_name": "Cholecalciferol", "category": "Vitamins", "price": 9.99, "discount_percent": 25, "manufacturer": "VitaHealth", "description": "Essential vitamin for bone health", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Ibuprofen 400mg", "generic_name": "Ibuprofen", "category": "Pain Relief", "price": 4.50, "discount_percent": 10, "manufacturer": "PainAway", "description": "Anti-inflammatory pain reliever", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Amlodipine 5mg", "generic_name": "Amlodipine Besylate", "category": "Heart Health", "price": 7.25, "discount_percent": 15, "manufacturer": "CardioPharm", "description": "Calcium channel blocker for blood pressure", "in_stock": True, "requires_prescription": True, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Loratadine 10mg", "generic_name": "Loratadine", "category": "Allergy", "price": 6.00, "discount_percent": 22, "manufacturer": "AllergyFree", "description": "24-hour allergy relief tablet", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Omega-3 Fish Oil", "generic_name": "EPA/DHA", "category": "Vitamins", "price": 14.99, "discount_percent": 30, "manufacturer": "NutraCare", "description": "Heart-healthy omega-3 supplement", "in_stock": True, "requires_prescription": False, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Azithromycin 500mg", "generic_name": "Azithromycin", "category": "Antibiotics", "price": 15.00, "discount_percent": 8, "manufacturer": "MedPharm", "description": "Macrolide antibiotic for various infections", "in_stock": True, "requires_prescription": True, "image_url": ""},
        {"id": str(uuid.uuid4()), "name": "Multivitamin Complex", "generic_name": "Multi Vitamins", "category": "Vitamins", "price": 11.50, "discount_percent": 20, "manufacturer": "VitaHealth", "description": "Complete daily multivitamin formula", "in_stock": True, "requires_prescription": False, "image_url": ""},
    ]

    doctors = [
        {"id": str(uuid.uuid4()), "name": "Dr. Sarah Johnson", "specialty": "General Physician", "experience_years": 12, "rating": 4.8, "consultation_fee": 30.0, "available_slots": ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"], "hospital": "City Medical Center", "image_url": "", "languages": ["English", "Spanish"]},
        {"id": str(uuid.uuid4()), "name": "Dr. Michael Chen", "specialty": "Cardiologist", "experience_years": 18, "rating": 4.9, "consultation_fee": 75.0, "available_slots": ["09:00", "10:30", "14:00", "15:30"], "hospital": "Heart & Vascular Institute", "image_url": "", "languages": ["English", "Mandarin"]},
        {"id": str(uuid.uuid4()), "name": "Dr. Emily Parker", "specialty": "Dermatologist", "experience_years": 8, "rating": 4.7, "consultation_fee": 50.0, "available_slots": ["10:00", "11:00", "13:00", "14:00", "16:00"], "hospital": "SkinCare Clinic", "image_url": "", "languages": ["English"]},
        {"id": str(uuid.uuid4()), "name": "Dr. Raj Patel", "specialty": "Pediatrician", "experience_years": 15, "rating": 4.9, "consultation_fee": 40.0, "available_slots": ["08:00", "09:00", "10:00", "11:00", "15:00"], "hospital": "Children's Wellness Center", "image_url": "", "languages": ["English", "Hindi"]},
        {"id": str(uuid.uuid4()), "name": "Dr. Lisa Thompson", "specialty": "Orthopedic", "experience_years": 20, "rating": 4.8, "consultation_fee": 65.0, "available_slots": ["09:00", "11:00", "14:00", "16:00"], "hospital": "Bone & Joint Hospital", "image_url": "", "languages": ["English"]},
        {"id": str(uuid.uuid4()), "name": "Dr. Amanda Willis", "specialty": "Gynecologist", "experience_years": 14, "rating": 4.8, "consultation_fee": 55.0, "available_slots": ["09:00", "10:00", "11:30", "14:00", "15:00"], "hospital": "Women's Health Center", "image_url": "", "languages": ["English", "French"]},
        {"id": str(uuid.uuid4()), "name": "Dr. James Morrison", "specialty": "Neurologist", "experience_years": 22, "rating": 4.9, "consultation_fee": 85.0, "available_slots": ["10:00", "11:30", "14:30", "16:00"], "hospital": "Neuro Sciences Institute", "image_url": "", "languages": ["English"]},
        {"id": str(uuid.uuid4()), "name": "Dr. Priya Sharma", "specialty": "General Physician", "experience_years": 10, "rating": 4.6, "consultation_fee": 25.0, "available_slots": ["08:00", "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"], "hospital": "HealthFirst Clinic", "image_url": "", "languages": ["English", "Hindi", "Telugu"]},
    ]

    await db.medicines.insert_many(medicines)
    await db.doctors.insert_many(doctors)
    
    return {"message": "Seed data created", "medicines": len(medicines), "doctors": len(doctors)}

# ---- Root ----

@api_router.get("/")
async def root():
    return {"message": "MedClone AI API", "version": "1.0.0"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup():
    await seed_data()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
