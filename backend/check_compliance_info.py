import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ems_project.settings')

import django
django.setup()

from employees.models import EMP_Master, Emp_Compliance_Track
from django.db.models import Count

total_emp = EMP_Master.objects.count()
total_docs = Emp_Compliance_Track.objects.count()

print(f"Total Employees: {total_emp}")
print(f"Total Compliance Documents: {total_docs}")

print("\n--- Status Breakdown ---")
for row in Emp_Compliance_Track.objects.values('status').annotate(c=Count('id')):
    print(f"  {row['status']}: {row['c']}")

print("\n--- Document Types Breakdown ---")
for row in Emp_Compliance_Track.objects.values('comp_type').annotate(c=Count('id')):
    print(f"  {row['comp_type']}: {row['c']}")

pending_docs = Emp_Compliance_Track.objects.filter(status='PENDING').select_related('emp')
pending_emps = sorted(list(set(d.emp.emp_id for d in pending_docs)))

print(f"\nTotal Employees who still have to submit documents: {len(pending_emps)}")
print(f"Employee IDs with pending documents: {pending_emps}")

print("\nFirst 10 pending document records:")
for d in list(pending_docs)[:10]:
    print(f"  [{d.emp.emp_id}] {d.emp.fname} {d.emp.lname} ({d.emp.status}) -> Missing: {d.comp_type}")

submitted_docs = Emp_Compliance_Track.objects.filter(status='SUBMITTED').count()
print(f"\nDocuments submitted by employees but awaiting HR verification: {submitted_docs}")
