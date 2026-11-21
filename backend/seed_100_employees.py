import sys
import os
import random
import datetime
from decimal import Decimal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ems_project.settings')

import django
django.setup()

from employees.models import (
    EMP_Master, Emp_Reg_Info, Emp_Bank_Info, Emp_CTC_Info, Emp_Compliance_Track
)

FIRST_NAMES = [
    "Aarav", "Aditi", "Aditya", "Akash", "Ananya", "Aniket", "Ankita", "Ansh", "Arjun", "Avani",
    "Bhavna", "Chetan", "Deepak", "Divya", "Gaurav", "Harsh", "Isha", "Ishaan", "Jay", "Juhi",
    "Kalyan", "Karan", "Kavya", "Kiran", "Kunal", "Lakshmi", "Madhav", "Manish", "Meera", "Mohit",
    "Neha", "Nikhil", "Nisha", "Nitin", "Pallavi", "Pooja", "Pranav", "Prateek", "Priya", "Rahul",
    "Rajesh", "Rakesh", "Ravi", "Riya", "Rohan", "Rohit", "Rupali", "Sachin", "Sameer", "Sanjay",
    "Sanya", "Saurabh", "Shikha", "Shivam", "Shruti", "Siddharth", "Simran", "Sneha", "Sonali", "Sparsh",
    "Subhash", "Suresh", "Tanvi", "Tarun", "Tejas", "Uday", "Utkarsh", "Vaibhav", "Varun", "Vikas",
    "Vikram", "Vinay", "Vishal", "Yash", "Yukta", "Abhishek", "Aishwarya", "Alok", "Amrita", "Anita"
]

LAST_NAMES = [
    "Sharma", "Verma", "Gupta", "Patel", "Reddy", "Mehta", "Nair", "Iyer", "Chopra", "Joshi",
    "Bhat", "Deshmukh", "Kulkarni", "Malhotra", "Kapoor", "Saxena", "Bose", "Das", "Banerjee", "Chatterjee",
    "Rao", "Subramanian", "Menon", "Pillai", "Chauhan", "Rathore", "Bhattacharya", "Dutta", "Pandey", "Mishra",
    "Yadav", "Trivedi", "Shukla", "Gowda", "Naidu", "Sen", "Roy", "Thakur", "Singh", "Kumar"
]

MIDDLE_NAMES = ["Kumar", "Singh", "Chandra", "Prasad", "Devi", "Lal", "Kant", "Nath", ""]

ROLES = [
    {"int": "Software Engineer", "ext": "SDE-1", "level": "L1", "sub": "A", "base": 650000},
    {"int": "Frontend Developer", "ext": "UI Engineer", "level": "L1", "sub": "B", "base": 700000},
    {"int": "Backend Developer", "ext": "Python/Django Dev", "level": "L1", "sub": "C", "base": 720000},
    {"int": "Senior Software Engineer", "ext": "SDE-2", "level": "L2", "sub": "A", "base": 1200000},
    {"int": "Cloud DevOps Engineer", "ext": "DevOps Specialist", "level": "L2", "sub": "B", "base": 1350000},
    {"int": "Product Designer", "ext": "UI/UX Specialist", "level": "L2", "sub": "C", "base": 1100000},
    {"int": "Data Analyst", "ext": "BI Specialist", "level": "L1", "sub": "B", "base": 680000},
    {"int": "Data Scientist", "ext": "ML Engineer", "level": "L2", "sub": "B", "base": 1400000},
    {"int": "QA Automation Lead", "ext": "Quality Engineer Lead", "level": "L3", "sub": "A", "base": 1500000},
    {"int": "Lead Product Designer", "ext": "Principal UI/UX Designer", "level": "L3", "sub": "B", "base": 1650000},
    {"int": "Engineering Manager", "ext": "EM - Platform", "level": "L4", "sub": "A", "base": 2400000},
    {"int": "Technical Architect", "ext": "Chief Architect", "level": "L4", "sub": "B", "base": 2800000},
    {"int": "VP of Engineering", "ext": "Vice President", "level": "L5", "sub": "A", "base": 3600000},
    {"int": "HR Generalist", "ext": "People Operations", "level": "L1", "sub": "C", "base": 600000},
    {"int": "Senior HR Manager", "ext": "HRBP Lead", "level": "L3", "sub": "A", "base": 1400000},
    {"int": "Finance Analyst", "ext": "Financial Planner", "level": "L2", "sub": "A", "base": 950000},
    {"int": "Product Marketing Lead", "ext": "Marketing Director", "level": "L3", "sub": "B", "base": 1700000},
    {"int": "Operations Executive", "ext": "Operations Associate", "level": "L1", "sub": "A", "base": 550000},
]

BANKS = [
    {"name": "State Bank of India", "ifsc": "SBIN0004123", "branch": "MG Road Branch"},
    {"name": "HDFC Bank", "ifsc": "HDFC0001024", "branch": "Koramangala Branch"},
    {"name": "ICICI Bank", "ifsc": "ICIC0000011", "branch": "Cyber City Branch"},
    {"name": "Axis Bank", "ifsc": "UTIB0000245", "branch": "Bandra West Branch"},
    {"name": "Kotak Mahindra Bank", "ifsc": "KKBK0000180", "branch": "Connaught Place Branch"},
    {"name": "Punjab National Bank", "ifsc": "PUNB0042500", "branch": "Sector 18 Branch"}
]

COMP_TYPES = [
    "Government ID (Aadhaar/PAN)",
    "Degree Certificate",
    "Previous Employer Relieving Letter",
    "Background Verification Check",
    "NDA Agreement",
    "Form 16 Tax Declaration"
]

print("Starting generation of 105 employees...")

# Create 105 employees: EMP001 to EMP105
for i in range(1, 106):
    emp_id = f"EMP{i:03d}"
    fname = FIRST_NAMES[(i - 1) % len(FIRST_NAMES)]
    lname = LAST_NAMES[((i * 3) + 7) % len(LAST_NAMES)]
    mname = MIDDLE_NAMES[i % len(MIDDLE_NAMES)]
    
    # New/recent hires (EMP071 to EMP105) are always ACTIVE.
    # Inactive employees are only historical staff (i <= 70) who completed tenure and exited.
    if i > 70:
        is_active = True
    else:
        is_active = (i % 4 != 0)
    status_val = "ACTIVE" if is_active else "INACTIVE"

    # Start date in chronological continuous order (EMP001 earliest, EMP105 most recent)
    days_ago = (106 - i) * 12
    start_date = datetime.date.today() - datetime.timedelta(days=days_ago)
    end_date = None
    if not is_active:
        exit_days_ago = max(1, days_ago // 3)
        end_date = datetime.date.today() - datetime.timedelta(days=exit_days_ago)

    emp, _ = EMP_Master.objects.update_or_create(
        emp_id=emp_id,
        defaults={
            "fname": fname,
            "mname": mname,
            "lname": lname,
            "start_date": start_date,
            "end_date": end_date,
            "status": status_val,
        }
    )

    # Unique PAN: 5 chars, 4 digits, 1 char
    pan_prefix = f"AA{fname[:2].upper()}{lname[:1].upper()}"
    pan = f"{pan_prefix[:5]}{i:04d}P"
    aadhaar = f"{800000000000 + i}"
    uan = f"1009{i:08d}"
    esi = f"3100{i:08d}"

    Emp_Reg_Info.objects.update_or_create(
        emp=emp,
        defaults={
            "pan": pan,
            "aadhaar": aadhaar,
            "uan_epf_acct_no": uan,
            "esi": esi
        }
    )

    # Bank details
    bank = BANKS[i % len(BANKS)]
    acct_no = f"{987000000000 + i * 17}"
    Emp_Bank_Info.objects.update_or_create(
        emp=emp,
        defaults={
            "bank_name": bank["name"],
            "branch_name": bank["branch"],
            "bank_acct_no": acct_no,
            "ifsc_code": bank["ifsc"]
        }
    )

    # CTC record
    role = ROLES[i % len(ROLES)]
    salary_variance = (i % 5) * 50000
    total_ctc = Decimal(str(role["base"] + salary_variance))

    Emp_CTC_Info.objects.update_or_create(
        emp=emp,
        start_of_ctc=start_date,
        defaults={
            "int_title": role["int"],
            "ext_title": role["ext"],
            "main_level": role["level"],
            "sub_level": role["sub"],
            "start_of_ctc": start_date,
            "end_of_ctc": end_date,
            "ctc_amt": total_ctc,
        }
    )

    # Compliance records (2 to 3 per employee)
    statuses = ["VERIFIED", "VERIFIED", "VERIFIED", "SUBMITTED", "PENDING"]
    num_docs = 2 + (i % 2)
    for doc_idx in range(num_docs):
        ctype = COMP_TYPES[(i + doc_idx) % len(COMP_TYPES)]
        cstatus = statuses[(i + doc_idx) % len(statuses)]
        doc_url = f"https://example.com/docs/{emp_id.lower()}_doc{doc_idx+1}.pdf" if cstatus != "PENDING" else ""
        Emp_Compliance_Track.objects.update_or_create(
            emp=emp,
            comp_type=ctype,
            defaults={
                "status": cstatus,
                "doc_url": doc_url
            }
        )

total = EMP_Master.objects.count()
active = EMP_Master.objects.filter(status='ACTIVE').count()
inactive = EMP_Master.objects.filter(status='INACTIVE').count()
print(f"SUCCESS! Total Employees seeded: {total} (Active: {active}, Inactive: {inactive})")
