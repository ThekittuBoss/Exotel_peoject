# Exotel Project

A comprehensive CRM (Customer Relationship Management) system built with Django REST Framework for the backend and React for the frontend.

## Features

- **Multi-tenant Architecture**: Company-based isolation with role-based permissions
- **Lead Management**: Complete lead lifecycle management with stages, activities, and follow-ups
- **User Management**: Role-based access control (Superuser, Company Admin, Manager, Agent)
- **Bulk Upload**: CSV-based bulk lead import with validation and error reporting
- **Dashboard Analytics**: Comprehensive reporting and analytics
- **RESTful API**: Well-documented API endpoints for all operations

## Tech Stack

### Backend
- **Django 4.2.7**: Web framework
- **Django REST Framework**: API development
- **PostgreSQL/SQLite**: Database
- **JWT Authentication**: Secure token-based authentication
- **Django Filters**: Advanced filtering capabilities

### Frontend
- **React 18**: UI library
- **Vite**: Build tool and development server
- **Bootstrap 5**: CSS framework
- **Axios**: HTTP client
- **React Router**: Client-side routing

## Project Structure

```
Exotel_peoject/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── accounts/          # User management app
│   ├── lead_management/   # Core CRM functionality
│   ├── crm_api/          # Main Django project
│   └── README.md
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── api/           # API service layer
│   │   └── context/       # React context providers
│   └── README.md
├── .gitignore
└── README.md
```

## Setup Instructions

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment configuration:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Run migrations:**
   ```bash
   python manage.py migrate
   ```

6. **Create superuser:**
   ```bash
   python manage.py createsuperuser
   ```

7. **Run development server:**
   ```bash
   python manage.py runserver
   ```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/login/` - User login
- `POST /api/auth/refresh/` - Refresh JWT token

### Companies
- `GET /api/companies/` - List companies
- `POST /api/companies/` - Create company

### Leads
- `GET /api/leads/` - List leads (with filtering)
- `POST /api/leads/` - Create lead
- `GET /api/leads/{id}/` - Get lead details
- `PUT /api/leads/{id}/` - Update lead
- `DELETE /api/leads/{id}/` - Delete lead

### Bulk Upload
- `POST /api/leads/bulk_upload/` - Upload leads via CSV
- `GET /api/bulk-upload-history/` - View upload history

## Usage

1. **Access the application** at `http://localhost:3000`
2. **Login** with your credentials
3. **Navigate through the dashboard** to manage leads, users, and settings
4. **Use bulk upload** feature to import leads from CSV files
5. **Monitor activities** and track lead progress through different stages

## Deployment

### Backend Deployment
```bash
# Production settings
DEBUG=False
ALLOWED_HOSTS=your-domain.com
DATABASE_URL=postgresql://user:password@host:port/database
```

### Frontend Deployment
```bash
npm run build
# Deploy the dist/ folder to your web server
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue on GitHub or contact the development team.
