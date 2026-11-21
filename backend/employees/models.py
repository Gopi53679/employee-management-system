from django.db import models
from django.contrib.auth.models import User

class EmployeeQuerySet(models.QuerySet):
    def active(self):
        return self.filter(is_deleted=False, status='ACTIVE')

    def non_deleted(self):
        return self.filter(is_deleted=False)

    def deleted(self):
        return self.filter(is_deleted=True)

class EmployeeManager(models.Manager):
    def get_queryset(self):
        return EmployeeQuerySet(self.model, using=self._db)

    def active(self):
        return self.get_queryset().active()

    def non_deleted(self):
        return self.get_queryset().non_deleted()

    def deleted(self):
        return self.get_queryset().deleted()

class EMP_Master(models.Model):
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('INACTIVE', 'Inactive'),
    ]

    emp_id = models.CharField(max_length=50, primary_key=True)
    fname = models.CharField(max_length=100)
    mname = models.CharField(max_length=100, blank=True, null=True)
    lname = models.CharField(max_length=100)
    start_date = models.DateField(db_index=True)
    end_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='ACTIVE', db_index=True)
    is_deleted = models.BooleanField(default=False, db_index=True)
    deleted_at = models.DateTimeField(blank=True, null=True)

    objects = EmployeeManager()
    all_objects = models.Manager()

    class Meta:
        verbose_name = "Employee"
        verbose_name_plural = "Employees"

    def __str__(self):
        return f"{self.emp_id} - {self.fname} {self.lname}"

class Emp_Reg_Info(models.Model):
    emp = models.OneToOneField(EMP_Master, on_delete=models.CASCADE, related_name='reg_info')
    pan = models.CharField(max_length=20, unique=True)
    aadhaar = models.CharField(max_length=20, unique=True)
    uan_epf_acct_no = models.CharField(max_length=50, blank=True, null=True)
    esi = models.CharField(max_length=50, blank=True, null=True)

    class Meta:
        verbose_name = "Statutory & Tax Identity"
        verbose_name_plural = "Statutory & Tax Identities"

    def __str__(self):
        return f"Statutory Info for {self.emp.emp_id}"

class Emp_Bank_Info(models.Model):
    emp = models.OneToOneField(EMP_Master, on_delete=models.CASCADE, related_name='bank_info')
    bank_acct_no = models.CharField(max_length=50)
    ifsc_code = models.CharField(max_length=20)
    branch_name = models.CharField(max_length=100)
    bank_name = models.CharField(max_length=100)

    class Meta:
        verbose_name = "Bank Account Detail"
        verbose_name_plural = "Bank Account Details"

    def __str__(self):
        return f"Bank Info for {self.emp.emp_id}"

class Emp_CTC_Info(models.Model):
    emp = models.ForeignKey(EMP_Master, on_delete=models.CASCADE, related_name='ctc_history')
    int_title = models.CharField(max_length=100)
    ext_title = models.CharField(max_length=100)
    main_level = models.CharField(max_length=50, db_index=True)
    sub_level = models.CharField(max_length=50)
    start_of_ctc = models.DateField(db_index=True)
    end_of_ctc = models.DateField(blank=True, null=True)
    ctc_amt = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        verbose_name = "Compensation Record"
        verbose_name_plural = "Compensation Records"
        ordering = ['-start_of_ctc']
        constraints = [
            models.CheckConstraint(
                check=models.Q(ctc_amt__gte=0),
                name='ctc_amt_non_negative'
            ),
        ]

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
    comp_type = models.CharField(max_length=100, db_index=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING', db_index=True)
    doc_url = models.URLField(max_length=500, blank=True, null=True)
    doc_file = models.FileField(upload_to='compliance_docs/%Y/%m/', blank=True, null=True)
    verified_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        verbose_name = "Compliance Document"
        verbose_name_plural = "Compliance Documents"

    def __str__(self):
        return f"{self.comp_type} - {self.status}"

class AuditLog(models.Model):
    ACTION_CHOICES = [
        ('CREATE', 'Created'),
        ('UPDATE', 'Updated'),
        ('EXIT', 'Exited'),
        ('DELETE', 'Deleted (Soft)'),
        ('RESTORE', 'Restored'),
        ('PERMANENT_DELETE', 'Permanently Deleted'),
        ('VERIFY', 'Verified'),
    ]

    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    model_name = models.CharField(max_length=50)
    object_id = models.CharField(max_length=50)
    description = models.TextField(blank=True)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.action} on {self.model_name} {self.object_id} at {self.timestamp}"
