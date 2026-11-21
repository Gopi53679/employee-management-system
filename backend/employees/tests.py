import datetime
from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework.authtoken.models import Token
from rest_framework import status
from .models import EMP_Master, Emp_Reg_Info, Emp_Bank_Info, Emp_CTC_Info, Emp_Compliance_Track, AuditLog

class EmployeeAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.test_user = User.objects.create_user(
            username='testadmin',
            email='testadmin@ems.local',
            password='testpassword123',
            is_staff=True
        )
        self.token = Token.objects.create(user=self.test_user)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)

        self.emp1 = EMP_Master.objects.create(
            emp_id="EMP101",
            fname="Alice",
            lname="Smith",
            start_date=datetime.date(2023, 1, 15),
            status="ACTIVE"
        )
        Emp_Reg_Info.objects.create(
            emp=self.emp1,
            pan="ABCDE1111A",
            aadhaar="111122223333"
        )
        Emp_Bank_Info.objects.create(
            emp=self.emp1,
            bank_name="HDFC",
            branch_name="Central",
            bank_acct_no="1234567890",
            ifsc_code="HDFC0001234"
        )

        self.emp2 = EMP_Master.objects.create(
            emp_id="EMP102",
            fname="Bob",
            lname="Johnson",
            start_date=datetime.date(2022, 6, 1),
            status="INACTIVE"
        )

    def test_unauthenticated_requests_blocked(self):
        anon_client = APIClient()
        response = anon_client.get('/api/v1/employees/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_list_employees_pagination(self):
        response = self.client.get('/api/v1/employees/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('count', response.data)
        self.assertIn('results', response.data)
        self.assertEqual(response.data['count'], 2)

    def test_search_employees(self):
        response = self.client.get('/api/v1/employees/', {'search': 'Alice'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['emp_id'], 'EMP101')

    def test_filter_by_status(self):
        response = self.client.get('/api/v1/employees/', {'status': 'ACTIVE'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['status'], 'ACTIVE')

    def test_create_employee_with_nested_data(self):
        data = {
            "emp_id": "EMP103",
            "fname": "Charlie",
            "lname": "Brown",
            "start_date": "2024-01-01",
            "status": "ACTIVE",
            "reg_info": {
                "pan": "CHRLB1234C",
                "aadhaar": "999988887777"
            },
            "bank_info": {
                "bank_acct_no": "9988776655",
                "ifsc_code": "ICIC0001234",
                "branch_name": "Tech Park",
                "bank_name": "ICICI"
            },
            "initial_ctc": {
                "int_title": "Software Engineer",
                "ext_title": "SWE I",
                "main_level": "L2",
                "sub_level": "B",
                "ctc_amt": "850000.00"
            }
        }
        response = self.client.post('/api/v1/employees/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(EMP_Master.objects.filter(emp_id="EMP103").exists())
        emp = EMP_Master.objects.get(emp_id="EMP103")
        self.assertEqual(emp.reg_info.pan, "CHRLB1234C")
        self.assertEqual(emp.bank_info.bank_name, "ICICI")
        self.assertEqual(emp.ctc_history.first().main_level, "L2")

        # Verify Audit Log was recorded
        audit = AuditLog.objects.filter(object_id="EMP103", action='CREATE').first()
        self.assertIsNotNone(audit)

    def test_update_employee(self):
        data = {
            "fname": "Alice-Updated",
            "lname": "Smith",
            "start_date": "2023-01-15",
            "status": "ACTIVE"
        }
        response = self.client.put('/api/v1/employees/EMP101/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.emp1.refresh_from_db()
        self.assertEqual(self.emp1.fname, "Alice-Updated")

    def test_exit_employee(self):
        response = self.client.post('/api/v1/employees/EMP101/exit/', {'end_date': '2024-12-31'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.emp1.refresh_from_db()
        self.assertEqual(self.emp1.status, "INACTIVE")
        self.assertEqual(str(self.emp1.end_date), "2024-12-31")

    def test_ctc_history(self):
        data = {
            "int_title": "Senior Engineer",
            "ext_title": "Senior Engineer",
            "main_level": "L3",
            "sub_level": "A",
            "start_of_ctc": "2024-01-01",
            "ctc_amt": "1500000.00"
        }
        response = self.client.post('/api/v1/employees/EMP101/ctc/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(self.emp1.ctc_history.count(), 1)

    def test_compliance_tracking(self):
        data = {
            "comp_type": "Address Proof",
            "status": "SUBMITTED",
            "doc_url": "https://example.com/doc.pdf"
        }
        response = self.client.post('/api/v1/employees/EMP101/compliance/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(self.emp1.compliance_records.count(), 1)

    def test_delete_employee(self):
        response = self.client.delete('/api/v1/employees/EMP102/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(EMP_Master.objects.non_deleted().filter(emp_id="EMP102").exists())
        self.assertTrue(EMP_Master.all_objects.filter(emp_id="EMP102", is_deleted=True).exists())

    def test_restore_employee(self):
        self.client.delete('/api/v1/employees/EMP102/')
        self.assertTrue(EMP_Master.all_objects.get(emp_id="EMP102").is_deleted)

        res = self.client.post('/api/v1/employees/EMP102/restore/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertFalse(EMP_Master.all_objects.get(emp_id="EMP102").is_deleted)

    def test_analytics_endpoint(self):
        anon_client = APIClient()
        response = anon_client.get('/api/v1/analytics/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('summary', response.data)
        self.assertEqual(response.data['summary']['total_employees'], 2)
        self.assertEqual(response.data['summary']['active_employees'], 1)
        self.assertEqual(response.data['summary']['inactive_employees'], 1)

    def test_auth_login(self):
        User.objects.create_user(username='loginuser', password='password123')
        anon = APIClient()
        res = anon.post('/api/v1/auth/login/', {'username': 'loginuser', 'password': 'password123'}, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['username'], 'loginuser')
        self.assertIn('token', res.data)

        # Invalid login
        res_bad = anon.post('/api/v1/auth/login/', {'username': 'loginuser', 'password': 'wrongpassword'}, format='json')
        self.assertEqual(res_bad.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_auth_register(self):
        anon = APIClient()
        res = anon.post('/api/v1/auth/register/', {
            'username': 'newuser1',
            'email': 'newuser1@test.com',
            'password': 'password123'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['username'], 'newuser1')
        self.assertIn('token', res.data)

    def test_next_emp_id(self):
        res = self.client.get('/api/v1/employees/next-id/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['next_emp_id'], 'EMP103')

    def test_clear_inactive_employees(self):
        res = self.client.post('/api/v1/employees/clear-inactive/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['deleted_count'], 1)
        self.assertFalse(EMP_Master.objects.non_deleted().filter(emp_id="EMP102").exists())
        self.assertTrue(EMP_Master.all_objects.filter(emp_id="EMP102", is_deleted=True).exists())

    def test_export_employees_csv(self):
        res = self.client.get('/api/v1/employees/export-csv/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res['Content-Type'], 'text/csv')
        self.assertIn('attachment; filename="employees_directory.csv"', res['Content-Disposition'])
        content = b''.join(res.streaming_content).decode('utf-8')
        self.assertIn('Employee ID,First Name,Middle Name,Last Name', content)
        self.assertIn('EMP101', content)

    def test_filter_by_level(self):
        Emp_CTC_Info.objects.create(
            emp=self.emp1,
            int_title="Lead Dev",
            ext_title="Lead Dev",
            main_level="L4",
            sub_level="A",
            start_of_ctc="2024-01-01",
            ctc_amt="1800000.00"
        )
        res_l4 = self.client.get('/api/v1/employees/', {'level': 'L4'})
        self.assertEqual(res_l4.status_code, status.HTTP_200_OK)
        self.assertEqual(res_l4.data['count'], 1)
        self.assertEqual(res_l4.data['results'][0]['emp_id'], 'EMP101')

        res_l1 = self.client.get('/api/v1/employees/', {'level': 'L1'})
        self.assertEqual(res_l1.status_code, status.HTTP_200_OK)
        self.assertEqual(res_l1.data['count'], 0)

    def test_verify_compliance_doc(self):
        doc = Emp_Compliance_Track.objects.create(
            emp=self.emp1,
            comp_type="PAN Card",
            status="PENDING",
            doc_url="https://example.com/pan.pdf"
        )
        res = self.client.post(f'/api/v1/compliance/{doc.id}/verify/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['status'], 'VERIFIED')
        doc.refresh_from_db()
        self.assertEqual(doc.status, 'VERIFIED')

    def test_pii_masking_in_profile(self):
        res = self.client.get('/api/v1/employees/EMP101/profile/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        reg = res.data['reg_info']
        bank = res.data['bank_info']
        self.assertEqual(reg['masked_aadhaar'], 'XXXX-XXXX-3333')
        self.assertEqual(reg['masked_pan'], 'ABXXXXX1A')
        self.assertTrue(bank['masked_bank_acct_no'].endswith('7890'))
