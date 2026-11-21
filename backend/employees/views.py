import csv
import re
from django.http import StreamingHttpResponse
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter
from django.utils import timezone
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from django.db.models import Sum, Count, Subquery, OuterRef
from .models import EMP_Master, Emp_CTC_Info, Emp_Compliance_Track, AuditLog
from .serializers import (
    EmployeeListSerializer, 
    EmployeeDetailSerializer, 
    EmpCTCInfoSerializer, 
    EmpComplianceSerializer,
    AuditLogSerializer
)

class Echo:
    """Pseudo file buffer that writes by returning the value directly for streaming."""
    def write(self, value):
        return value

class EmployeeViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    queryset = EMP_Master.objects.non_deleted().prefetch_related('ctc_history').order_by('emp_id')
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ['status']
    search_fields = ['emp_id', 'fname', 'lname', 'ctc_history__int_title', 'ctc_history__ext_title', 'ctc_history__main_level']

    def get_queryset(self):
        qs = EMP_Master.objects.non_deleted().prefetch_related('ctc_history').order_by('emp_id')
        level = self.request.query_params.get('level')
        if level and level != 'ALL':
            latest_ctc_level = Emp_CTC_Info.objects.filter(
                emp=OuterRef('pk')
            ).order_by('-start_of_ctc').values('main_level')[:1]
            qs = qs.annotate(current_level=Subquery(latest_ctc_level)).filter(current_level=level)
        return qs

    def perform_create(self, serializer):
        instance = serializer.save()
        AuditLog.objects.create(
            action='CREATE',
            model_name='EMP_Master',
            object_id=instance.emp_id,
            description=f"Created employee {instance.fname} {instance.lname}",
            user=self.request.user if self.request.user.is_authenticated else None
        )

    def perform_update(self, serializer):
        instance = serializer.save()
        AuditLog.objects.create(
            action='UPDATE',
            model_name='EMP_Master',
            object_id=instance.emp_id,
            description=f"Updated details for employee {instance.fname} {instance.lname}",
            user=self.request.user if self.request.user.is_authenticated else None
        )

    def perform_destroy(self, instance):
        instance.is_deleted = True
        instance.deleted_at = timezone.now()
        instance.save()
        AuditLog.objects.create(
            action='DELETE',
            model_name='EMP_Master',
            object_id=instance.emp_id,
            description=f"Soft-deleted employee {instance.fname} {instance.lname}",
            user=self.request.user if self.request.user.is_authenticated else None
        )

    def get_serializer_class(self):
        if self.action == 'list':
            return EmployeeListSerializer
        return EmployeeDetailSerializer

    @action(detail=True, methods=['get'])
    def profile(self, request, pk=None):
        employee = self.get_object()
        serializer = EmployeeDetailSerializer(employee)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def exit(self, request, pk=None):
        employee = self.get_object()
        end_date = request.data.get('end_date', timezone.now().date())
        
        employee.status = 'INACTIVE'
        employee.end_date = end_date
        employee.save()
        AuditLog.objects.create(
            action='EXIT',
            model_name='EMP_Master',
            object_id=employee.emp_id,
            description=f"Offboarded employee {employee.fname} {employee.lname} with end date {end_date}",
            user=request.user if request.user.is_authenticated else None
        )
        return Response({'status': 'Employee offboarded successfully'})

    @action(detail=True, methods=['get', 'post'], url_path='ctc')
    def ctc_history(self, request, pk=None):
        employee = self.get_object()
        if request.method == 'POST':
            serializer = EmpCTCInfoSerializer(data=request.data)
            if serializer.is_valid():
                instance = serializer.save(emp=employee)
                AuditLog.objects.create(
                    action='CREATE',
                    model_name='Emp_CTC_Info',
                    object_id=str(instance.id),
                    description=f"Added CTC record {instance.main_level}-{instance.sub_level} (INR {instance.ctc_amt}) for {employee.emp_id}",
                    user=request.user if request.user.is_authenticated else None
                )
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        serializer = EmpCTCInfoSerializer(employee.ctc_history.all(), many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get', 'post'], url_path='compliance')
    def compliance(self, request, pk=None):
        employee = self.get_object()
        if request.method == 'POST':
            serializer = EmpComplianceSerializer(data=request.data)
            if serializer.is_valid():
                instance = serializer.save(emp=employee)
                AuditLog.objects.create(
                    action='CREATE',
                    model_name='Emp_Compliance_Track',
                    object_id=str(instance.id),
                    description=f"Added compliance document '{instance.comp_type}' for {employee.emp_id}",
                    user=request.user if request.user.is_authenticated else None
                )
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        serializer = EmpComplianceSerializer(employee.compliance_records.all(), many=True)
        return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def analytics_view(request):
    total = EMP_Master.objects.non_deleted().count()
    active = EMP_Master.objects.active().count()
    inactive = EMP_Master.objects.non_deleted().filter(status='INACTIVE').count()
    deleted_count = EMP_Master.objects.deleted().count()

    total_ctc_agg = Emp_CTC_Info.objects.filter(
        emp__status='ACTIVE',
        emp__is_deleted=False,
        end_of_ctc__isnull=True
    ).aggregate(total=Sum('ctc_amt'))
    total_ctc = float(total_ctc_agg['total'] or 0)

    # Compliance counts for ACTIVE employees
    active_compliance_qs = Emp_Compliance_Track.objects.filter(emp__is_deleted=False, emp__status='ACTIVE')
    active_total_compliance = active_compliance_qs.count()
    active_verified_compliance = active_compliance_qs.filter(status='VERIFIED').count()
    active_pending_compliance = active_compliance_qs.filter(status='PENDING').count()
    active_submitted_compliance = active_compliance_qs.filter(status='SUBMITTED').count()
    active_rejected_compliance = active_compliance_qs.filter(status='REJECTED').count()

    active_emp_pending_count = EMP_Master.objects.filter(
        is_deleted=False, 
        status='ACTIVE', 
        compliance_records__status='PENDING'
    ).distinct().count()

    # All non-deleted compliance
    all_compliance_qs = Emp_Compliance_Track.objects.filter(emp__is_deleted=False)
    all_pending_compliance = all_compliance_qs.filter(status='PENDING').count()
    inactive_pending_compliance = Emp_Compliance_Track.objects.filter(emp__is_deleted=False, emp__status='INACTIVE', status='PENDING').count()

    # Main level distribution
    levels = list(
        Emp_CTC_Info.objects.filter(emp__status='ACTIVE', emp__is_deleted=False, end_of_ctc__isnull=True)
        .values('main_level')
        .annotate(count=Count('id'))
        .order_by('main_level')
    )

    # Recent 5 employees
    recent_qs = EMP_Master.objects.non_deleted().order_by('-emp_id')[:5]
    recent_serializer = EmployeeListSerializer(recent_qs, many=True)

    return Response({
        'summary': {
            'total_employees': total,
            'active_employees': active,
            'inactive_employees': inactive,
            'deleted_employees': deleted_count,
            'total_annual_ctc': total_ctc,
            'total_compliance_docs': active_total_compliance,
            'verified_compliance_docs': active_verified_compliance,
            'pending_compliance_docs': active_pending_compliance,
            'submitted_compliance_docs': active_submitted_compliance,
            'rejected_compliance_docs': active_rejected_compliance,
            'active_employees_pending_docs': active_emp_pending_count,
            'all_pending_compliance_docs': all_pending_compliance,
            'inactive_pending_compliance_docs': inactive_pending_compliance,
        },
        'level_distribution': levels,
        'recent_employees': recent_serializer.data,
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username', '').strip()
    password = request.data.get('password', '').strip()

    if not username or not password:
        return Response({'detail': 'Username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(request, username=username, password=password)
    if user is not None:
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'username': user.username,
            'email': user.email or f"{user.username}@ems.local",
            'is_staff': user.is_staff,
            'role': 'Administrator' if user.is_superuser else ('Staff Member' if user.is_staff else 'Employee'),
        })

    return Response({'detail': 'Invalid username or password.'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    username = request.data.get('username', '').strip()
    email = request.data.get('email', '').strip()
    password = request.data.get('password', '').strip()

    if not username or not password:
        return Response({'detail': 'Username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    if len(password) < 6:
        return Response({'detail': 'Password must be at least 6 characters long.'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username__iexact=username).exists():
        return Response({'detail': 'Username already taken. Please choose another.'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(
        username=username,
        email=email or f"{username}@ems.local",
        password=password
    )
    token, _ = Token.objects.get_or_create(user=user)
    return Response({
        'token': token.key,
        'username': user.username,
        'email': user.email,
        'is_staff': user.is_staff,
        'role': 'Staff Member',
        'message': 'Account registered successfully.'
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def clear_inactive_employees_view(request):
    inactive_qs = EMP_Master.objects.filter(status='INACTIVE', is_deleted=False)
    count = inactive_qs.count()
    if count == 0:
        return Response({'deleted_count': 0, 'message': 'No inactive employees found to clear.'})

    inactive_qs.update(is_deleted=True, deleted_at=timezone.now())
    AuditLog.objects.create(
        action='DELETE',
        model_name='EMP_Master',
        object_id='BATCH',
        description=f"Archived {count} inactive employee(s) to Archive History",
        user=request.user if request.user.is_authenticated else None
    )
    return Response({
        'deleted_count': count,
        'message': f'Successfully moved {count} inactive employee(s) to Archive History.'
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def next_emp_id_view(request):
    max_num = 0
    for eid in EMP_Master.all_objects.values_list('emp_id', flat=True).iterator(chunk_size=500):
        match = re.search(r'(\d+)', str(eid))
        if match:
            num = int(match.group(1))
            if num > max_num:
                max_num = num
    next_id = f"EMP{max_num + 1:03d}"
    return Response({'next_emp_id': next_id})


@api_view(['POST'])
@permission_classes([AllowAny])
def logout_view(request):
    if request.user and request.user.is_authenticated:
        Token.objects.filter(user=request.user).delete()
    return Response({'status': 'Logged out successfully.'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def compliance_hub_view(request):
    status_filter = request.GET.get('status')
    qs = Emp_Compliance_Track.objects.filter(emp__is_deleted=False).select_related('emp').order_by('-id')
    if status_filter:
        qs = qs.filter(status=status_filter.upper())
    
    results = []
    for item in qs:
        file_url = item.doc_file.url if item.doc_file else item.doc_url
        results.append({
            'id': item.id,
            'emp_id': item.emp.emp_id,
            'emp_name': f"{item.emp.fname} {item.emp.lname}",
            'emp_status': item.emp.status,
            'comp_type': item.comp_type,
            'status': item.status,
            'doc_url': file_url,
            'verified_at': item.verified_at.strftime('%Y-%m-%d %H:%M') if item.verified_at else None,
        })
    return Response(results)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def payroll_hub_view(request):
    qs = Emp_CTC_Info.objects.filter(emp__is_deleted=False, end_of_ctc__isnull=True).select_related('emp').order_by('-ctc_amt')
    results = []
    for item in qs:
        results.append({
            'id': item.id,
            'emp_id': item.emp.emp_id,
            'emp_name': f"{item.emp.fname} {item.emp.lname}",
            'emp_status': item.emp.status,
            'int_title': item.int_title,
            'ext_title': item.ext_title,
            'main_level': item.main_level,
            'sub_level': item.sub_level,
            'start_of_ctc': item.start_of_ctc,
            'ctc_amt': float(item.ctc_amt),
        })
    return Response(results)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def export_employees_csv_view(request):
    def csv_rows():
        pseudo_buffer = Echo()
        writer = csv.writer(pseudo_buffer)
        yield writer.writerow([
            'Employee ID', 'First Name', 'Middle Name', 'Last Name',
            'Status', 'Start Date', 'End Date', 'Designation', 'Level', 'Sub Level', 'Annual CTC (INR)',
            'PAN', 'Aadhaar', 'Bank Name', 'Bank Account No', 'IFSC Code'
        ])
        employees = EMP_Master.objects.non_deleted().prefetch_related('ctc_history', 'reg_info', 'bank_info').order_by('emp_id').iterator(chunk_size=100)
        for emp in employees:
            latest_ctc = emp.ctc_history.first()
            designation = (latest_ctc.ext_title or latest_ctc.int_title) if latest_ctc else '-'
            main_lvl = latest_ctc.main_level if latest_ctc else '-'
            sub_lvl = latest_ctc.sub_level if latest_ctc else '-'
            ctc_val = float(latest_ctc.ctc_amt) if latest_ctc else 0.0

            reg = getattr(emp, 'reg_info', None)
            pan = reg.pan if reg else ''
            aadhaar = reg.aadhaar if reg else ''

            bank = getattr(emp, 'bank_info', None)
            bank_name = bank.bank_name if bank else ''
            acct_no = bank.bank_acct_no if bank else ''
            ifsc = bank.ifsc_code if bank else ''
                
            yield writer.writerow([
                emp.emp_id, emp.fname, emp.mname or '', emp.lname,
                emp.status, emp.start_date, emp.end_date or '',
                designation, main_lvl, sub_lvl, f"{ctc_val:,.2f}" if ctc_val else '0.00',
                pan, aadhaar, bank_name, acct_no, ifsc
            ])

    response = StreamingHttpResponse(csv_rows(), content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="employees_directory.csv"'
    return response


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_compliance_doc_view(request, doc_id):
    try:
        doc = Emp_Compliance_Track.objects.select_related('emp').get(id=doc_id)
        doc.status = 'VERIFIED'
        doc.verified_at = timezone.now()
        doc.save()
        AuditLog.objects.create(
            action='VERIFY',
            model_name='Emp_Compliance_Track',
            object_id=str(doc.id),
            description=f"Verified {doc.comp_type} for {doc.emp.fname} {doc.emp.lname} ({doc.emp.emp_id})",
            user=request.user if request.user.is_authenticated else None
        )
        return Response({
            'message': f"Document '{doc.comp_type}' for {doc.emp.fname} {doc.emp.lname} ({doc.emp.emp_id}) verified successfully.",
            'id': doc.id,
            'status': 'VERIFIED'
        })
    except Emp_Compliance_Track.DoesNotExist:
        return Response({'detail': 'Compliance document not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def deleted_employees_history_view(request):
    deleted_qs = EMP_Master.all_objects.filter(is_deleted=True).prefetch_related('ctc_history').order_by('-deleted_at')
    results = []
    for emp in deleted_qs:
        latest_ctc = emp.ctc_history.first()
        designation = (latest_ctc.ext_title or latest_ctc.int_title) if latest_ctc else '-'
        lvl = latest_ctc.main_level if latest_ctc else '-'
        results.append({
            'emp_id': emp.emp_id,
            'fname': emp.fname,
            'lname': emp.lname,
            'status': emp.status,
            'designation': designation,
            'level': lvl,
            'start_date': str(emp.start_date),
            'deleted_at': emp.deleted_at.strftime('%Y-%m-%d %H:%M') if emp.deleted_at else 'Recently'
        })
    return Response(results)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def restore_employee_view(request, pk):
    try:
        emp = EMP_Master.all_objects.get(emp_id=pk, is_deleted=True)
        emp.is_deleted = False
        emp.deleted_at = None
        emp.save()
        AuditLog.objects.create(
            action='RESTORE',
            model_name='EMP_Master',
            object_id=emp.emp_id,
            description=f"Restored employee {emp.fname} {emp.lname} ({emp.emp_id})",
            user=request.user if request.user.is_authenticated else None
        )
        return Response({
            'message': f"Employee {emp.fname} {emp.lname} ({emp.emp_id}) restored successfully!",
            'emp_id': emp.emp_id
        })
    except EMP_Master.DoesNotExist:
        return Response({'detail': 'Deleted employee not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def permanent_delete_employee_view(request, pk):
    try:
        emp = EMP_Master.all_objects.get(emp_id=pk, is_deleted=True)
        emp_id = emp.emp_id
        emp_name = f"{emp.fname} {emp.lname}"
        emp.delete()
        AuditLog.objects.create(
            action='PERMANENT_DELETE',
            model_name='EMP_Master',
            object_id=emp_id,
            description=f"Permanently deleted employee {emp_name} ({emp_id})",
            user=request.user if request.user.is_authenticated else None
        )
        return Response({
            'message': f"Employee {emp_id} permanently removed.",
            'emp_id': emp_id
        })
    except EMP_Master.DoesNotExist:
        return Response({'detail': 'Deleted employee not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def audit_logs_view(request):
    logs = AuditLog.objects.select_related('user').all()[:50]
    serializer = AuditLogSerializer(logs, many=True)
    return Response(serializer.data)
