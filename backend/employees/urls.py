from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    EmployeeViewSet, 
    analytics_view, 
    login_view, 
    logout_view,
    register_view,
    clear_inactive_employees_view,
    next_emp_id_view,
    compliance_hub_view,
    payroll_hub_view,
    export_employees_csv_view,
    verify_compliance_doc_view,
    deleted_employees_history_view,
    restore_employee_view,
    permanent_delete_employee_view,
    audit_logs_view
)

router = DefaultRouter()
router.register(r'employees', EmployeeViewSet)

urlpatterns = [
    path('auth/login/', login_view, name='login'),
    path('auth/register/', register_view, name='register'),
    path('auth/logout/', logout_view, name='logout'),
    path('audit-logs/', audit_logs_view, name='audit-logs'),
    path('analytics/', analytics_view, name='analytics'),
    path('compliance/', compliance_hub_view, name='compliance-hub'),
    path('compliance/<int:doc_id>/verify/', verify_compliance_doc_view, name='verify-compliance'),
    path('payroll/', payroll_hub_view, name='payroll-hub'),
    path('employees/export-csv/', export_employees_csv_view, name='export-csv'),
    path('employees/deleted-history/', deleted_employees_history_view, name='deleted-history'),
    path('employees/<str:pk>/restore/', restore_employee_view, name='restore-employee'),
    path('employees/<str:pk>/permanent-delete/', permanent_delete_employee_view, name='permanent-delete'),
    path('employees/clear-inactive/', clear_inactive_employees_view, name='clear-inactive'),
    path('employees/next-id/', next_emp_id_view, name='next-emp-id'),
    path('', include(router.urls)),
]
