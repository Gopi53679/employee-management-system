# Employee Management System (EMS)

Full-stack application for managing employee records, built with Django and React.

## Prerequisites
- Python 3.10+
- Node.js 16+
- MySQL Database

## Project Structure
```
EMPLOYEE MANAGEMENT SYSTEM/
├── backend/                # Django Project
│   ├── ems_project/        # Settings & Config
│   ├── employees/          # Employee App (Models, Views, Serializers)
│   ├── requirements.txt    # Python dependencies
│   ├── manage.py
│   └── .env                # Database credentials
└── frontend/               # React Project (Vite)
    ├── src/
    │   ├── api.js          # Axios config
    │   ├── components/     # UI Components
    │   ├── pages/          # React Pages (Directory, Form, Profile)
    │   └── App.jsx         # Routing
    └── package.json
```

## Installation & Setup

### 1. Backend Setup
1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
3.  The `.env` file is pre-configured with the provided database credentials.
4.  Run migrations:
    ```bash
    python manage.py migrate
    ```
5.  Start the server:
    ```bash
    python manage.py runserver
    ```
    The API will be available at `http://localhost:8000/api/v1/`.

### 2. Frontend Setup
1.  Open a new terminal and navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
    The application will run at `http://localhost:5173/`.

## Features
- **Directory**: View all employees with status indicators. Search by ID/Name and filter by Status.
- **Create/Edit**: Comprehensive form for Personal, Registration (PAN/Aadhaar/UAN/ESI), and Bank details.
- **Profile**: Detailed view of employee info.
    - **CTC History**: Track compensation changes over time.
    - **Compliance**: Upload and track status of documents.
    - **Exit**: Mark employee as inactive with an end date.

## API Endpoints
- `GET /api/v1/employees/`: List workers
- `POST /api/v1/employees/`: Create worker
- `GET /api/v1/employees/{id}/profile/`: Get full profile (Nested)
- `POST /api/v1/employees/{id}/ctc/`: Add CTC record
- `POST /api/v1/employees/{id}/compliance/`: Add compliance doc
- `POST /api/v1/employees/{id}/exit/`: Exit worker

## Example JSON for Create Employee
```json
{
  "emp_id": "EMP001",
  "fname": "John",
  "lname": "Doe",
  "start_date": "2024-01-01",
  "status": "ACTIVE",
  "reg_info": {
    "pan": "ABCDE1234F",
    "aadhaar": "123456789012"
  },
  "bank_info": {
    "bank_acct_no": "9876543210",
    "ifsc_code": "SBIN0001234",
    "bank_name": "SBI",
    "branch_name": "Main Branch"
  }
}
```
