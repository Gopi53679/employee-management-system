import re
from rest_framework import serializers
from .models import EMP_Master, Emp_Reg_Info, Emp_Bank_Info, Emp_CTC_Info, Emp_Compliance_Track, AuditLog

class EmpRegInfoSerializer(serializers.ModelSerializer):
    masked_aadhaar = serializers.SerializerMethodField()
    masked_pan = serializers.SerializerMethodField()

    class Meta:
        model = Emp_Reg_Info
        fields = ['pan', 'aadhaar', 'uan_epf_acct_no', 'esi', 'masked_aadhaar', 'masked_pan']

    def get_masked_aadhaar(self, obj):
        if not obj.aadhaar:
            return ''
        clean = str(obj.aadhaar).replace(' ', '').replace('-', '')
        if len(clean) >= 4:
            return f"XXXX-XXXX-{clean[-4:]}"
        return 'XXXX-XXXX-XXXX'

    def get_masked_pan(self, obj):
        if not obj.pan or len(obj.pan) < 5:
            return obj.pan or ''
        return f"{obj.pan[:2]}XXXXX{obj.pan[-2:]}"

    def validate_pan(self, value):
        if value:
            val = value.strip().upper()
            if not re.match(r'^[A-Z]{5}[0-9]{4}[A-Z]{1}$', val):
                raise serializers.ValidationError("PAN must be in standard Indian format (e.g., ABCDE1234F).")
            return val
        return value

    def validate_aadhaar(self, value):
        if value:
            clean = re.sub(r'[\s-]', '', str(value))
            if not re.match(r'^\d{12}$', clean):
                raise serializers.ValidationError("Aadhaar must be exactly 12 digits.")
            return clean
        return value

class EmpBankInfoSerializer(serializers.ModelSerializer):
    masked_bank_acct_no = serializers.SerializerMethodField()

    class Meta:
        model = Emp_Bank_Info
        fields = ['bank_acct_no', 'ifsc_code', 'branch_name', 'bank_name', 'masked_bank_acct_no']

    def get_masked_bank_acct_no(self, obj):
        if not obj.bank_acct_no:
            return ''
        clean = str(obj.bank_acct_no).strip()
        if len(clean) > 4:
            return f"{'•' * (len(clean) - 4)}{clean[-4:]}"
        return clean

    def validate_ifsc_code(self, value):
        if value:
            val = value.strip().upper()
            if not re.match(r'^[A-Z]{4}0[A-Z0-9]{6}$', val):
                raise serializers.ValidationError("IFSC must be 4 uppercase letters, 0, and 6 alphanumeric characters.")
            return val
        return value

class EmpCTCInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Emp_CTC_Info
        exclude = ['emp']

    def validate_ctc_amt(self, value):
        if value < 0:
            raise serializers.ValidationError("CTC amount cannot be negative.")
        return value

class EmpComplianceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Emp_Compliance_Track
        exclude = ['emp']

class EmployeeListSerializer(serializers.ModelSerializer):
    level = serializers.SerializerMethodField()
    main_level = serializers.SerializerMethodField()
    designation = serializers.SerializerMethodField()

    class Meta:
        model = EMP_Master
        fields = ['emp_id', 'fname', 'lname', 'status', 'start_date', 'end_date', 'level', 'main_level', 'designation']

    def get_level(self, obj):
        latest_ctc = obj.ctc_history.first()
        if latest_ctc:
            return f"{latest_ctc.main_level}-{latest_ctc.sub_level}" if latest_ctc.sub_level else latest_ctc.main_level
        return "-"

    def get_main_level(self, obj):
        latest_ctc = obj.ctc_history.first()
        return latest_ctc.main_level if latest_ctc else "-"

    def get_designation(self, obj):
        latest_ctc = obj.ctc_history.first()
        if latest_ctc:
            return latest_ctc.ext_title or latest_ctc.int_title
        return "-"

class EmployeeDetailSerializer(serializers.ModelSerializer):
    reg_info = EmpRegInfoSerializer(required=False)
    bank_info = EmpBankInfoSerializer(required=False)
    initial_ctc = serializers.DictField(required=False, write_only=True)
    ctc_history = EmpCTCInfoSerializer(many=True, read_only=True)
    compliance_records = EmpComplianceSerializer(many=True, read_only=True)

    class Meta:
        model = EMP_Master
        fields = '__all__'

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance is not None:
            self.fields['emp_id'].required = False

    def create(self, validated_data):
        reg_data = validated_data.pop('reg_info', None)
        bank_data = validated_data.pop('bank_info', None)
        initial_ctc = validated_data.pop('initial_ctc', None)
        
        employee = EMP_Master.objects.create(**validated_data)
        
        if reg_data:
            Emp_Reg_Info.objects.create(emp=employee, **reg_data)
        
        if bank_data:
            Emp_Bank_Info.objects.create(emp=employee, **bank_data)

        if initial_ctc and (initial_ctc.get('main_level') or initial_ctc.get('int_title') or initial_ctc.get('ext_title')):
            ctc_amt = initial_ctc.get('ctc_amt') or '0.00'
            start_date = initial_ctc.get('start_of_ctc') or employee.start_date
            Emp_CTC_Info.objects.create(
                emp=employee,
                int_title=initial_ctc.get('int_title') or 'Staff',
                ext_title=initial_ctc.get('ext_title') or initial_ctc.get('int_title') or 'Staff',
                main_level=initial_ctc.get('main_level', 'L1'),
                sub_level=initial_ctc.get('sub_level', 'A'),
                start_of_ctc=start_date,
                ctc_amt=ctc_amt
            )
            
        return employee

    def update(self, instance, validated_data):
        reg_data = validated_data.pop('reg_info', None)
        bank_data = validated_data.pop('bank_info', None)
        initial_ctc = validated_data.pop('initial_ctc', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        if reg_data:
            Emp_Reg_Info.objects.update_or_create(emp=instance, defaults=reg_data)
            
        if bank_data:
            Emp_Bank_Info.objects.update_or_create(emp=instance, defaults=bank_data)

        if initial_ctc and (initial_ctc.get('main_level') or initial_ctc.get('int_title') or initial_ctc.get('ext_title')):
            latest_ctc = instance.ctc_history.first()
            if latest_ctc:
                for k, v in initial_ctc.items():
                    if v is not None and v != '':
                        setattr(latest_ctc, k, v)
                latest_ctc.save()
            else:
                Emp_CTC_Info.objects.create(
                    emp=instance,
                    int_title=initial_ctc.get('int_title') or 'Staff',
                    ext_title=initial_ctc.get('ext_title') or 'Staff',
                    main_level=initial_ctc.get('main_level', 'L1'),
                    sub_level=initial_ctc.get('sub_level', 'A'),
                    start_of_ctc=initial_ctc.get('start_of_ctc') or instance.start_date,
                    ctc_amt=initial_ctc.get('ctc_amt') or '0.00'
                )
            
        return instance

class AuditLogSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog
        fields = ['id', 'action', 'model_name', 'object_id', 'description', 'user_name', 'timestamp']

    def get_user_name(self, obj):
        return obj.user.username if obj.user else 'System'
