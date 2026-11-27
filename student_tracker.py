"""
Student Data Tracking System for RELAY
=====================================
This module tracks every student interaction for:
1. Business intelligence (what students want)
2. Commission tracking (which colleges they join)
3. Conversion metrics (interest → admission)
"""

from datetime import datetime
from pydantic import BaseModel
from typing import Optional, List
import json

class StudentProfile(BaseModel):
    """Student profile created during conversation."""
    student_id: str  # Auto-generated UUID
    timestamp: datetime
    
    # Stage 1: Discovery
    hobbies: List[str] = []  # e.g., ["gaming", "music"]
    interests: str = ""  # e.g., "Game Development"
    
    # Stage 2: Career paths revealed
    careers_shown: List[str] = []
    career_interest: str = ""  # What they chose
    
    # Stage 3: Refinement
    location: str = ""  # e.g., "California"
    budget: str = ""  # e.g., "under $50k"
    preferred_country: str = ""  # e.g., "USA"
    
    # Stage 4: Matching
    colleges_shown: List[dict] = []  # [{name, match_score, commission}]
    college_selected: Optional[str] = None
    
    # Conversion tracking
    admission_status: str = "prospect"  # prospect → applied → admitted → enrolled
    commission_earned: float = 0.0
    admission_date: Optional[datetime] = None
    
    # Metadata
    language: str = "English"
    session_duration_seconds: int = 0
    conversation_turns: int = 0
    contact_info: Optional[str] = None  # Phone/email for follow-up

class CollegeDatabase(BaseModel):
    """College information for matching & commission."""
    college_name: str
    location: str
    country: str
    programs: List[str]  # e.g., ["Game Development", "CS"]
    tuition_range: str  # e.g., "$30k-50k"
    commission_per_student: float  # e.g., 500.0 INR or $50
    admission_rate: float  # e.g., 0.35
    scholarship_available: bool
    website: str
    contact_email: str

class ConversationLog(BaseModel):
    """Log every message for analytics."""
    student_id: str
    timestamp: datetime
    role: str  # "student" or "relay"
    message: str
    stage: str  # 1, 2, 3, 4
    language: str

# ============ SAMPLE DATA ============

SAMPLE_COLLEGES = [
    {
        "college_name": "Manipal Academy of Higher Education",
        "location": "Manipal",
        "country": "India",
        "programs": ["Game Development", "Computer Science", "Digital Media"],
        "tuition_range": "₹4-6 lakhs/year",
        "commission_per_student": 5000.0,  # 5000 INR per admission
        "admission_rate": 0.45,
        "scholarship_available": True,
        "website": "www.manipal.edu",
        "contact_email": "admissions@manipal.edu"
    },
    {
        "college_name": "VIT University",
        "location": "Vellore",
        "country": "India",
        "programs": ["CS", "Game Development", "AI/ML"],
        "tuition_range": "₹3-5 lakhs/year",
        "commission_per_student": 4500.0,
        "admission_rate": 0.40,
        "scholarship_available": True,
        "website": "www.vit.ac.in",
        "contact_email": "admissions@vit.ac.in"
    },
    {
        "college_name": "BITS Pilani",
        "location": "Pilani",
        "country": "India",
        "programs": ["CS", "Game Development", "Cybersecurity"],
        "tuition_range": "₹5-7 lakhs/year",
        "commission_per_student": 8000.0,
        "admission_rate": 0.25,
        "scholarship_available": True,
        "website": "www.bits-pilani.ac.in",
        "contact_email": "admissions@bits-pilani.ac.in"
    },
    {
        "college_name": "SRM University",
        "location": "Chennai",
        "country": "India",
        "programs": ["Game Development", "CS", "Digital Media"],
        "tuition_range": "₹3-4 lakhs/year",
        "commission_per_student": 4000.0,
        "admission_rate": 0.50,
        "scholarship_available": True,
        "website": "www.srmuniversity.ac.in",
        "contact_email": "admissions@srmuniversity.ac.in"
    }
]

# ============ COMMISSION STRUCTURE ============
"""
Per-Student Commission:
- India: ₹4,000 - ₹8,000 per admission
- USA: $50 - $150 per admission
- Can negotiate with colleges for higher commissions

Example: 100 students admitted → 100 × ₹5000 = ₹5 lakhs/month!

Future: Add more benefits per college:
- Early admission offers
- Scholarship coordination
- Post-admission support
"""

# ============ SPREADSHEET FORMAT ============
"""
Google Sheets / Excel columns for tracking:

| Student ID | Name | Phone | Email | Hobby | Career | Location | Budget | College | Status | Commission | Date |
|------------|------|-------|-------|-------|--------|----------|--------|---------|--------|-----------|------|
| S001 | Arjun | 9876543210 | arjun@email.com | Gaming | Game Dev | Mumbai | <50k | BITS | Admitted | ₹8000 | 2026-03 |
| S002 | Priya | 8765432109 | priya@email.com | Art | 3D Art | Delhi | <30k | VIT | Applied | 0 | 2026-02 |
| S003 | Rohan | 7654321098 | rohan@email.com | Coding | AI/ML | Bangalore | <60k | Manipal | Enrolled | ₹5000 | 2026-01 |

This data helps you:
1. See which careers/colleges are most popular
2. Track conversions (prospect → admitted → enrolled)
3. Calculate revenue per hobby type
4. Optimize marketing

EXPORT: Every student interaction → CSV for analysis
"""

# ============ PYTHON: LOG TO GOOGLE SHEETS (Optional) ============
"""
# Install: pip install gspread oauth2client

from google.oauth2.service_account import Credentials
import gspread

def log_to_google_sheets(student_profile: StudentProfile):
    '''Log student to Google Sheets for tracking'''
    
    # Connect to Google Sheets
    credentials = Credentials.from_service_account_file('credentials.json')
    gc = gspread.authorize(credentials)
    
    # Open spreadsheet
    worksheet = gc.open("Relay Students").worksheet("Tracking")
    
    # Add row
    worksheet.append_row([
        student_profile.student_id,
        student_profile.hobbies[0] if student_profile.hobbies else "",
        student_profile.career_interest,
        student_profile.location,
        student_profile.budget,
        student_profile.college_selected or "",
        student_profile.admission_status,
        student_profile.commission_earned,
        student_profile.timestamp.isoformat(),
    ])

# Call after each admission:
# log_to_google_sheets(student_data)
"""

# ============ API ENDPOINT: SAVE STUDENT DATA ============
"""
# In api.py, add this endpoint:

@app.post("/api/student/save")
async def save_student(profile: StudentProfile):
    '''Save student profile after conversation'''
    # Save to database
    # Log to Google Sheets
    # Trigger college connection if ready
    return {"status": "saved", "student_id": profile.student_id}

@app.get("/api/colleges/search")
async def search_colleges(hobby: str, location: str, budget: str):
    '''Search matching colleges'''
    # Filter from SAMPLE_COLLEGES based on hobby, location, budget
    # Return with commission info
    return {
        "colleges": filtered_colleges,
        "commission_per_student": 5000  # Example
    }

@app.post("/api/student/connect-to-college")
async def connect_to_college(student_id: str, college_id: str):
    '''Connect student to college admissions'''
    # Send student details to college
    # College handles admission process
    # You get commission when admitted
    return {"status": "connected", "college": college_name}
"""

print("=" * 60)
print("RELAY v2 - Student Data Tracking System")
print("=" * 60)
print("\nKey Metrics to Track:")
print("1. Total students: Count of unique students")
print("2. Conversion rate: (Admitted / Total) * 100")
print("3. Revenue: Total commissions earned")
print("4. Top careers: Which interests convert best")
print("5. Top colleges: Which colleges send most admissions")
print("\nSample Tracking Sheet:")
print("https://docs.google.com/spreadsheets/...")
print("\nReady to scale! 🚀")
