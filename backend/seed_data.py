import sys
import os
import datetime
from decimal import Decimal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ems_project.settings')

import django
django.setup()

from employees.models import (
    EMP_Master, Emp_Reg_Info, Emp_Bank_Info, Emp_CTC_Info, Emp_Compliance_Track
)

sample_employees = [
    {
        "emp_id": "EMP001",
        "fname": "Aarav",
        "mname": "Kumar",
        "lname": "Sharma",
        "start_date": datetime.date(2022, 3, 1),
        "status": "ACTIVE",
        "reg": {"pan": "AAAPA1234K", "aadhaar": "987654321098", "uan_epf_acct_no": "100912345678", "esi": "310012345678"},
        "bank": {"bank_name": "State Bank of India", "branch_name": "MG Road, Bengaluru", "bank_acct_no": "10293847561", "ifsc_code": "SBIN0004123"},
        "ctc": [
            {"int_title": "Software Engineer", "ext_title": "SDE-1", "main_level": "L1", "sub_level": "A", "start_of_ctc": datetime.date(2022, 3, 1), "end_of_ctc": datetime.date(2023, 6, 30), "ctc_amt": Decimal("750000.00")},
            {"int_title": "Senior Software Engineer", "ext_title": "SDE-2", "main_level": "L2", "sub_level": "B", "start_of_ctc": datetime.date(2023, 7, 1), "end_of_ctc": None, "ctc_amt": Decimal("1350000.00")},
        ],
        "comp": [
            {"comp_type": "Government ID (Aadhaar/PAN)", "status": "VERIFIED", "doc_url": "https://example.com/docs/aarav_id.pdf"},
            {"comp_type": "B.Tech Degree Certificate", "status": "VERIFIED", "doc_url": "https://example.com/docs/aarav_degree.pdf"},
            {"comp_type": "Previous Employer Relieving Letter", "status": "VERIFIED", "doc_url": "https://example.com/docs/aarav_relieving.pdf"},
        ]
    },
    {
        "emp_id": "EMP002",
        "fname": "Priya",
        "mname": "Nair",
        "lname": "Menon",
        "start_date": datetime.date(2021, 8, 15),
        "status": "ACTIVE",
        "reg": {"pan": "BBBPB2345M", "aadhaar": "876543210987", "uan_epf_acct_no": "100923456789", "esi": "310023456789"},
        "bank": {"bank_name": "HDFC Bank", "branch_name": "Koramangala, Bengaluru", "bank_acct_no": "5010023487651", "ifsc_code": "HDFC0001024"},
        "ctc": [
            {"int_title": "Product Designer", "ext_title": "UI/UX Designer", "main_level": "L2", "sub_level": "A", "start_of_ctc": datetime.date(2021, 8, 15), "end_of_ctc": datetime.date(2023, 3, 31), "ctc_amt": Decimal("900000.00")},
            {"int_title": "Lead Product Designer", "ext_title": "Principal UI/UX Designer", "main_level": "L3", "sub_level": "A", "start_of_ctc": datetime.date(2023, 4, 1), "end_of_ctc": None, "ctc_amt": Decimal("1600000.00")},
        ],
        "comp": [
            {"comp_type": "Government ID Proof", "status": "VERIFIED", "doc_url": "https://example.com/docs/priya_id.pdf"},
            {"comp_type": "Design Portfolio Credential", "status": "VERIFIED", "doc_url": "https://example.com/docs/priya_portfolio.pdf"},
            {"comp_type": "NDA Agreement", "status": "VERIFIED", "doc_url": "https://example.com/docs/priya_nda.pdf"}
        ]
    },
    {
        "emp_id": "EMP003",
        "fname": "Rohan",
        "mname": "",
        "lname": "Verma",
        "start_date": datetime.date(2023, 1, 10),
        "status": "ACTIVE",
        "reg": {"pan": "CCCPC3456V", "aadhaar": "765432109876", "uan_epf_acct_no": "100934567890", "esi": "310034567890"},
        "bank": {"bank_name": "ICICI Bank", "branch_name": "Cyber City, Gurugram", "bank_acct_no": "001105001234", "ifsc_code": "ICIC0000011"},
        "ctc": [
            {"int_title": "Cloud DevOps Engineer", "ext_title": "DevOps Specialist", "main_level": "L2", "sub_level": "C", "start_of_ctc": datetime.date(2023, 1, 10), "end_of_ctc": None, "ctc_amt": Decimal("1200000.00")},
        ],
        "comp": [
            {"comp_type": "AWS Solutions Architect Certificate", "status": "VERIFIED", "doc_url": "https://example.com/docs/rohan_aws.pdf"},
            {"comp_type": "Background Verification Report", "status": "SUBMITTED", "doc_url": "https://example.com/docs/rohan_bgv.pdf"}
        ]
    },
    {
        "emp_id": "EMP004",
        "fname": "Ananya",
        "mname": "Rao",
        "lname": "Deshmukh",
        "start_date": datetime.date(2020, 11, 1),
        "status": "ACTIVE",
        "reg": {"pan": "DDDPD4567D", "aadhaar": "654321098765", "uan_epf_acct_no": "100945678901", "esi": "310045678901"},
        "bank": {"bank_name": "Axis Bank", "branch_name": "Bandra West, Mumbai", "bank_acct_no": "918010045678901", "ifsc_code": "UTIB0000245"},
        "ctc": [
            {"int_title": "Engineering Manager", "ext_title": "EM - Platform", "main_level": "L4", "sub_level": "B", "start_of_ctc": datetime.date(2020, 11, 1), "end_of_ctc": None, "ctc_amt": Decimal("2400000.00")},
        ],
        "comp": [
            {"comp_type": "Post Graduate Degree", "status": "VERIFIED", "doc_url": "https://example.com/docs/ananya_degree.pdf"},
            {"comp_type": "Form 16 Tax Verification", "status": "VERIFIED", "doc_url": "https://example.com/docs/ananya_tax.pdf"},
            {"comp_type": "Code of Conduct Acknowledgment", "status": "VERIFIED", "doc_url": "https://example.com/docs/ananya_coc.pdf"}
        ]
    },
    {
        "emp_id": "EMP005",
        "fname": "Vikram",
        "mname": "Singh",
        "lname": "Rathore",
        "start_date": datetime.date(2023, 7, 1),
        "status": "ACTIVE",
        "reg": {"pan": "EEEPV5678R", "aadhaar": "543210987654", "uan_epf_acct_no": "100956789012", "esi": "310056789012"},
        "bank": {"bank_name": "Kotak Mahindra Bank", "branch_name": "Connaught Place, Delhi", "bank_acct_no": "7812903456", "ifsc_code": "KKBK0000180"},
        "ctc": [
            {"int_title": "Data Analyst", "ext_title": "Business Intelligence Analyst", "main_level": "L1", "sub_level": "B", "start_of_ctc": datetime.date(2023, 7, 1), "end_of_ctc": None, "ctc_amt": Decimal("680000.00")},
        ],
        "comp": [
            {"comp_type": "Address Proof (Electricity Bill)", "status": "PENDING", "doc_url": ""},
            {"comp_type": "Educational Marksheets", "status": "SUBMITTED", "doc_url": "https://example.com/docs/vikram_marks.pdf"}
        ]
    },
    {
        "emp_id": "EMP006",
        "fname": "Sneha",
        "mname": "Kumari",
        "lname": "Patel",
        "start_date": datetime.date(2022, 5, 10),
        "status": "ACTIVE",
        "reg": {"pan": "FFFPS6789P", "aadhaar": "432109876543", "uan_epf_acct_no": "100967890123", "esi": "310067890123"},
        "bank": {"bank_name": "HDFC Bank", "branch_name": "Navrangpura, Ahmedabad", "bank_acct_no": "5010098712345", "ifsc_code": "HDFC0000006"},
        "ctc": [
            {"int_title": "HR Generalist", "ext_title": "People Operations Specialist", "main_level": "L2", "sub_level": "A", "start_of_ctc": datetime.date(2022, 5, 10), "end_of_ctc": None, "ctc_amt": Decimal("820000.00")},
        ],
        "comp": [
            {"comp_type": "MBA HR Certificate", "status": "VERIFIED", "doc_url": "https://example.com/docs/sneha_mba.pdf"},
            {"comp_type": "Background Check Cleared", "status": "VERIFIED", "doc_url": "https://example.com/docs/sneha_bgv.pdf"}
        ]
    },
    {
        "emp_id": "EMP007",
        "fname": "Karthik",
        "mname": "",
        "lname": "Subramanian",
        "start_date": datetime.date(2021, 2, 1),
        "status": "ACTIVE",
        "reg": {"pan": "GGGPK7890S", "aadhaar": "321098765432", "uan_epf_acct_no": "100978901234", "esi": "310078901234"},
        "bank": {"bank_name": "State Bank of India", "branch_name": "T Nagar, Chennai", "bank_acct_no": "20394857610", "ifsc_code": "SBIN0000965"},
        "ctc": [
            {"int_title": "QA Automation Lead", "ext_title": "Quality Engineer Lead", "main_level": "L3", "sub_level": "B", "start_of_ctc": datetime.date(2021, 2, 1), "end_of_ctc": None, "ctc_amt": Decimal("1450000.00")},
        ],
        "comp": [
            {"comp_type": "ISTQB Certification", "status": "VERIFIED", "doc_url": "https://example.com/docs/karthik_istqb.pdf"},
            {"comp_type": "Relieving & Experience Letters", "status": "VERIFIED", "doc_url": "https://example.com/docs/karthik_exp.pdf"}
        ]
    },
    {
        "emp_id": "EMP008",
        "fname": "Divya",
        "mname": "Sri",
        "lname": "Reddy",
        "start_date": datetime.date(2023, 9, 15),
        "status": "ACTIVE",
        "reg": {"pan": "HHHPD8901R", "aadhaar": "210987654321", "uan_epf_acct_no": "100989012345", "esi": "310089012345"},
        "bank": {"bank_name": "ICICI Bank", "branch_name": "Hitec City, Hyderabad", "bank_acct_no": "024505009876", "ifsc_code": "ICIC0000245"},
        "ctc": [
            {"int_title": "Frontend Engineer", "ext_title": "React Specialist", "main_level": "L1", "sub_level": "C", "start_of_ctc": datetime.date(2023, 9, 15), "end_of_ctc": None, "ctc_amt": Decimal("720000.00")},
        ],
        "comp": [
            {"comp_type": "PAN & Aadhaar Copies", "status": "VERIFIED", "doc_url": "https://example.com/docs/divya_id.pdf"},
            {"comp_type": "Provident Fund Transfer Declaration", "status": "PENDING", "doc_url": ""}
        ]
    },
    {
        "emp_id": "EMP009",
        "fname": "Manish",
        "mname": "Chand",
        "lname": "Gupta",
        "start_date": datetime.date(2021, 6, 1),
        "end_date": datetime.date(2024, 8, 31),
        "status": "INACTIVE",
        "reg": {"pan": "IIIEM9012G", "aadhaar": "109876543210", "uan_epf_acct_no": "100990123456", "esi": "310090123456"},
        "bank": {"bank_name": "Punjab National Bank", "branch_name": "Sector 18, Noida", "bank_acct_no": "0425000100987", "ifsc_code": "PUNB0042500"},
        "ctc": [
            {"int_title": "Backend Developer", "ext_title": "Python/Django Dev", "main_level": "L2", "sub_level": "A", "start_of_ctc": datetime.date(2021, 6, 1), "end_of_ctc": datetime.date(2024, 8, 31), "ctc_amt": Decimal("1100000.00")},
        ],
        "comp": [
            {"comp_type": "Exit Clearance Form", "status": "VERIFIED", "doc_url": "https://example.com/docs/manish_exit.pdf"},
            {"comp_type": "Asset Handover Receipt", "status": "VERIFIED", "doc_url": "https://example.com/docs/manish_asset.pdf"}
        ]
    },
    {
        "emp_id": "EMP010",
        "fname": "Tanvi",
        "mname": "",
        "lname": "Bose",
        "start_date": datetime.date(2020, 4, 1),
        "end_date": datetime.date(2023, 12, 15),
        "status": "INACTIVE",
        "reg": {"pan": "JJJPT0123B", "aadhaar": "908765432109", "uan_epf_acct_no": "100901234567", "esi": "310001234567"},
        "bank": {"bank_name": "HDFC Bank", "branch_name": "Salt Lake, Kolkata", "bank_acct_no": "5010087654321", "ifsc_code": "HDFC0000014"},
        "ctc": [
            {"int_title": "Product Marketing Lead", "ext_title": "Marketing Manager", "main_level": "L3", "sub_level": "A", "start_of_ctc": datetime.date(2020, 4, 1), "end_of_ctc": datetime.date(2023, 12, 15), "ctc_amt": Decimal("1500000.00")},
        ],
        "comp": [
            {"comp_type": "Final Settlement Letter", "status": "VERIFIED", "doc_url": "https://example.com/docs/tanvi_settlement.pdf"}
        ]
    }
]

print("Seeding database...")
for data in sample_employees:
    emp, created = EMP_Master.objects.update_or_create(
        emp_id=data["emp_id"],
        defaults={
            "fname": data["fname"],
            "mname": data["mname"],
            "lname": data["lname"],
            "start_date": data["start_date"],
            "end_date": data.get("end_date"),
            "status": data["status"],
        }
    )

    Emp_Reg_Info.objects.update_or_create(
        emp=emp,
        defaults=data["reg"]
    )

    Emp_Bank_Info.objects.update_or_create(
        emp=emp,
        defaults=data["bank"]
    )

    for ctc in data.get("ctc", []):
        Emp_CTC_Info.objects.update_or_create(
            emp=emp,
            start_of_ctc=ctc["start_of_ctc"],
            defaults=ctc
        )

    for comp in data.get("comp", []):
        Emp_Compliance_Track.objects.update_or_create(
            emp=emp,
            comp_type=comp["comp_type"],
            defaults=comp
        )

    print(f"  {'[Created]' if created else '[Updated]'} Employee {emp.emp_id} - {emp.fname} {emp.lname} ({emp.status})")

total = EMP_Master.objects.count()
active = EMP_Master.objects.filter(status='ACTIVE').count()
inactive = EMP_Master.objects.filter(status='INACTIVE').count()
print(f"\nDone! Total Employees: {total} (Active: {active}, Inactive: {inactive})")
