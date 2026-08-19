from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter
from django.utils import timezone
from .models import EMP_Master, Emp_CTC_Info, Emp_Compliance_Track
from .serializers import (
    EmployeeListSerializer, 
    EmployeeDetailSerializer, 
    EmpCTCInfoSerializer, 
    EmpComplianceSerializer
)

class EmployeeViewSet(viewsets.ModelViewSet):
    queryset = EMP_Master.objects.all().order_by('emp_id')
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ['status']
    search_fields = ['emp_id', 'fname', 'lname']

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
        return Response({'status': 'Employee exited successfully'})

    @action(detail=True, methods=['get', 'post'], url_path='ctc')
    def ctc_history(self, request, pk=None):
        employee = self.get_object()
        if request.method == 'POST':
            serializer = EmpCTCInfoSerializer(data=request.data)
            if serializer.is_valid():
                serializer.save(emp=employee)
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        # GET
        ctc_records = enumerate(employee.ctc_history.all())
        serializer = EmpCTCInfoSerializer(employee.ctc_history.all(), many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get', 'post'], url_path='compliance')
    def compliance(self, request, pk=None):
        employee = self.get_object()
        if request.method == 'POST':
            serializer = EmpComplianceSerializer(data=request.data)
            if serializer.is_valid():
                serializer.save(emp=employee)
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        # GET
        serializer = EmpComplianceSerializer(employee.compliance_records.all(), many=True)
        return Response(serializer.data)
