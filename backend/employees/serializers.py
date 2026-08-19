from rest_framework import serializers
from .models import EMP_Master, Emp_Reg_Info, Emp_Bank_Info, Emp_CTC_Info, Emp_Compliance_Track

class EmpRegInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Emp_Reg_Info
        fields = ['pan', 'aadhaar', 'uan_epf_acct_no', 'esi']

class EmpBankInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Emp_Bank_Info
        fields = ['bank_acct_no', 'ifsc_code', 'branch_name', 'bank_name']

class EmpCTCInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Emp_CTC_Info
        exclude = ['emp']

class EmpComplianceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Emp_Compliance_Track
        exclude = ['emp']

class EmployeeListSerializer(serializers.ModelSerializer):
    class Meta:
        model = EMP_Master
        fields = ['emp_id', 'fname', 'lname', 'status', 'start_date', 'end_date']

class EmployeeDetailSerializer(serializers.ModelSerializer):
    reg_info = EmpRegInfoSerializer(required=False)
    bank_info = EmpBankInfoSerializer(required=False)
    ctc_history = EmpCTCInfoSerializer(many=True, read_only=True)
    compliance_records = EmpComplianceSerializer(many=True, read_only=True)

    class Meta:
        model = EMP_Master
        fields = '__all__'

    def create(self, validated_data):
        reg_data = validated_data.pop('reg_info', None)
        bank_data = validated_data.pop('bank_info', None)
        
        employee = EMP_Master.objects.create(**validated_data)
        
        if reg_data:
            Emp_Reg_Info.objects.create(emp=employee, **reg_data)
        
        if bank_data:
            Emp_Bank_Info.objects.create(emp=employee, **bank_data)
            
        return employee

    def update(self, instance, validated_data):
        reg_data = validated_data.pop('reg_info', None)
        bank_data = validated_data.pop('bank_info', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        if reg_data:
            Emp_Reg_Info.objects.update_or_create(emp=instance, defaults=reg_data)
            
        if bank_data:
            Emp_Bank_Info.objects.update_or_create(emp=instance, defaults=bank_data)
            
        return instance
