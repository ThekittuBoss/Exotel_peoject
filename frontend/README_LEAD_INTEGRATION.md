# Lead Management Frontend Integration

## Overview
Complete frontend integration for the Lead Management module has been implemented. The backend API is ready and exposes endpoints under `/api/lead-management/` for Leads, Stages, Sub-Stages, CustomEntity, CustomField, Activities, and metadata fetch per company.

## Features Implemented

### ✅ Core Components
- **leadService.js**: Complete API service layer with authentication and error handling
- **DynamicLeadForm.jsx**: Dynamic form rendering supporting all field types (text, number, date, boolean, select)
- **LeadTable.jsx**: Dynamic table with pagination, custom columns, and role-based actions
- **LeadFilters.jsx**: Advanced filtering by stage, sub-stage, dates, and custom fields
- **ActivityTimeline.jsx**: Timeline component for displaying lead activities
- **ConfirmDialog.jsx**: Reusable confirmation modal for destructive actions

### ✅ Pages
- **Leads.jsx**: Main listing page with filters and table
- **LeadDetail.jsx**: Comprehensive detail view with custom data and activities
- **LeadForm.jsx**: Modal-based create/edit forms
- **LeadStages.jsx**: Stage and sub-stage management (Admin/Manager roles)
- **LeadEntities.jsx**: Metadata management (Superuser only)
- **LeadReports.jsx**: Analytics dashboard with charts

### ✅ Key Features
- **Role-Based Access Control**: SUPERUSER, C_ADMIN, L_MANAGER, AGENT permissions
- **Dynamic Form Validation**: Required fields enforced based on sub-stage rules
- **Responsive Design**: Bootstrap-based UI following project theme
- **Real-time Filtering**: Server-side pagination and filtering
- **Charts & Analytics**: Chart.js integration for reports

## API Integration

### Service Methods
```javascript
// Leads
leadService.getLeads(params)     // GET /api/lead-management/leads/
leadService.getLead(id)          // GET /api/lead-management/leads/{id}/
leadService.createLead(data)     // POST /api/lead-management/leads/
leadService.updateLead(id, data) // PUT /api/lead-management/leads/{id}/
leadService.deleteLead(id)       // DELETE /api/lead-management/leads/{id}/

// Metadata
leadService.getStages()          // GET /api/lead-management/stages/
leadService.getSubStages()       // GET /api/lead-management/sub-stages/
leadService.getEntities(companyId) // GET /api/lead-management/entities/?company={id}
leadService.getFields(entityId)  // GET /api/lead-management/fields/?entity={id}

// Activities
leadService.createActivity(leadId, data) // POST /api/lead-management/activities/
```

### Request/Response Examples

#### Create Lead
```javascript
const leadData = {
  first_name: "John",
  last_name: "Doe",
  email: "john@example.com",
  phone: "+1234567890",
  stage: 1,
  sub_stage: 1,
  location: 1,
  assigned_to: 1,
  notes: "Initial contact",
  next_followup_date: "2024-01-15",
  custom_data: {
    program: { program_name: "MBA", duration: "2 years" },
    institute: { institute_name: "ABC University", location: "New York" }
  }
};

await leadService.createLead(leadData);
```

#### Get Leads with Filters
```javascript
const params = {
  page: 1,
  page_size: 25,
  stage: 1,
  assigned_to: 'me',
  date_from: '2024-01-01',
  date_to: '2024-12-31'
};

const response = await leadService.getLeads(params);
// response.data.results contains leads array
// response.data.pagination contains pagination info
```

## Navigation & Routing

### Sidebar Updates
Added "Leads" section with sub-menu:
- **All Leads**: `/leads` (all roles)
- **Stages**: `/leads/stages` (Admin/Manager)
- **Entities**: `/leads/entities` (Superuser only)
- **Reports**: `/leads/reports` (all roles)

### Route Protection
All routes are protected with role-based access control matching backend permissions.

## UI/UX Guidelines Followed

### Theme Consistency
- Uses existing gradient colors (`#667eea` to `#764ba2`)
- Bootstrap components with custom shadows and borders
- Consistent spacing and typography

### Icons
- Bootstrap Icons throughout (`bi-eye`, `bi-pencil`, `bi-trash`, etc.)
- Consistent icon usage for actions

### Responsive Design
- Mobile-first approach with collapsible sidebar
- Responsive tables and forms
- Touch-friendly buttons and inputs

## Role-Based Permissions

### SUPERUSER
- Full access to all features
- Can manage metadata (entities and fields)
- Can view all company data

### C_ADMIN (Company Admin)
- Can manage stages and sub-stages
- Full CRUD on leads
- Can assign leads to any user in company

### L_MANAGER (Location Manager)
- Can manage stages and sub-stages for their location
- Can assign leads to agents in their location
- Limited lead editing permissions

### AGENT
- Can view and edit assigned leads
- Limited fields: stage, sub_stage, notes, next_followup_date
- Cannot assign leads to others

## Validation & Business Logic

### Dynamic Form Validation
- Required fields validated based on sub-stage `required_fields`
- Email format validation
- Custom field validation by type

### Sub-Stage Rules
```javascript
// Example sub-stage configuration
{
  id: 1,
  name: "Qualified Lead",
  required_fields: ["common.email", "program.program_name"]
}
```

### Custom Data Structure
```javascript
custom_data: {
  [entity_name]: {
    [field_name]: value
  }
}
```

## Charts & Analytics

### Available Charts
1. **Stage Funnel**: Doughnut chart showing lead distribution by stage
2. **Leads Over Time**: Line chart with monthly lead creation trends
3. **Entity Breakdown**: Bar chart for custom field aggregations
4. **KPIs**: Total leads, won leads, conversion rate

### Chart.js Configuration
- Responsive charts with custom colors
- Interactive tooltips and legends
- Consistent styling with app theme

## Testing Instructions

### 1. Navigation Testing
- Verify sidebar shows Leads section for all roles
- Check sub-menu items appear based on permissions
- Test route protection for unauthorized access

### 2. Lead Management Testing
- Create lead with basic info and custom fields
- Test dynamic form validation
- Verify table pagination and filtering
- Test edit functionality with role restrictions

### 3. Metadata Testing (Superuser)
- Create new entity and fields
- Test field types (text, select, boolean, etc.)
- Verify forms update with new fields
- Test field validation rules

### 4. Reports Testing
- Check chart data accuracy
- Test custom field filtering in charts
- Verify KPI calculations

### 5. Role Testing
- Test with different user roles
- Verify UI elements hide/show correctly
- Check API calls respect permissions

## Performance Considerations

### Optimization Features
- Server-side pagination for large datasets
- Lazy loading of metadata
- Efficient re-rendering with React hooks
- Minimal API calls with proper caching

### Loading States
- Spinner components during API calls
- Disabled states for forms during submission
- Toast notifications for success/error feedback

## Browser Compatibility
- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6+ features supported
- Responsive design tested on mobile/tablet/desktop

## Future Enhancements
- Real-time updates with WebSocket integration
- Bulk actions for lead management
- Export functionality (CSV/PDF)
- Advanced search with saved filters
- Lead import from external sources

## Support
For issues or questions regarding the Lead Management frontend integration, refer to the backend API documentation and ensure all endpoints are properly configured.
