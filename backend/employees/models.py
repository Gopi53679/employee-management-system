from django.db import models

class EMP_Master(models.Model):
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('INACTIVE', 'Inactive'),
    ]

    emp_id = models.CharField(max_length=50, primary_key=True)
    fname = models.CharField(max_length=100)
    mname = models.CharField(max_length=100, blank=True, null=True)
    lname = models.CharField(max_length=100)
    start_date = models.DateField()
    end_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='ACTIVE')

    def __str__(self):
        return f"{self.emp_id} - {self.fname} {self.lname}"

class Emp_Reg_Info(models.Model):
    emp = models.OneToOneField(EMP_Master, on_delete=models.CASCADE, related_name='reg_info')
    pan = models.CharField(max_length=20, unique=True)
    aadhaar = models.CharField(max_length=20, unique=True)
    uan_epf_acct_no = models.CharField(max_length=50, blank=True, null=True)
    esi = models.CharField(max_length=50, blank=True, null=True)

    def __str__(self):
        return f"Reg Info for {self.emp.emp_id}"

class Emp_Bank_Info(models.Model):
    emp = models.OneToOneField(EMP_Master, on_delete=models.CASCADE, related_name='bank_info')
    bank_acct_no = models.CharField(max_length=50)
    ifsc_code = models.CharField(max_length=20)
    branch_name = models.CharField(max_length=100)
    bank_name = models.CharField(max_length=100)

    def __str__(self):
        return f"Bank Info for {self.emp.emp_id}"

class Emp_CTC_Info(models.Model):
    emp = models.ForeignKey(EMP_Master, on_delete=models.CASCADE, related_name='ctc_history')
    int_title = models.CharField(max_length=100)
    ext_title = models.CharField(max_length=100)
    main_level = models.CharField(max_length=50)
    sub_level = models.CharField(max_length=50)
    start_of_ctc = models.DateField()
    end_of_ctc = models.DateField(blank=True, null=True)
    ctc_amt = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        ordering = ['-start_of_ctc']

    def __str__(self):
        return f"CTC for {self.emp.emp_id} ({self.start_of_ctc})"

class Emp_Compliance_Track(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('SUBMITTED', 'Submitted'),
        ('VERIFIED', 'Verified'),
        ('REJECTED', 'Rejected'),
    ]

    emp = models.ForeignKey(EMP_Master, on_delete=models.CASCADE, related_name='compliance_records')
    comp_type = models.CharField(max_length=100) # e.g., "Address Proof", "Education Cert"
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    doc_url = models.URLField(max_length=500, blank=True, null=True)

    def __str__(self):
        return f"{self.comp_type} - {self.status}"
