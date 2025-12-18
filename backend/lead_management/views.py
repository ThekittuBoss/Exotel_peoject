from rest_framework import viewsets, status, serializers
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter
from django.db import models
import csv
import io
from datetime import datetime
from .models import Program, Institute, Stage, SubStage, Source, Lead, LeadActivity, BulkUploadHistory
from .serializers import (
    ProgramSerializer, ProgramCreateSerializer, InstituteSerializer, InstituteCreateSerializer, StageSerializer, SubStageSerializer, SourceSerializer,
    LeadSerializer, LeadCreateSerializer, LeadUpdateSerializer, LeadActivitySerializer, BulkUploadHistorySerializer
)
from .permissions import (
    IsSuperUser, IsCompanyAdmin, IsManager, IsAgent, IsWithinSameCompany,
    CanManageLeads, CanManageStages
)


class ProgramViewSet(viewsets.ModelViewSet):
    queryset = Program.objects.all()
    serializer_class = ProgramSerializer
    permission_classes = [IsWithinSameCompany]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['company', 'institute']
    ordering_fields = ['name', 'created_at']

    def get_serializer_class(self):
        if self.action == 'create':
            return ProgramCreateSerializer
        return ProgramSerializer

    def get_queryset(self):
        if self.request.user.is_superuser:
            return Program.objects.all()
        return Program.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        if self.request.user.is_superuser:
            company_id = self.request.query_params.get('company_id')
            if company_id:
                serializer.save(company_id=company_id)
            else:
                raise serializers.ValidationError("company_id query parameter is required for superusers")
        elif self.request.user.company:
            serializer.save(company=self.request.user.company)
        else:
            raise serializers.ValidationError("User must be associated with a company")


class InstituteViewSet(viewsets.ModelViewSet):
    queryset = Institute.objects.all()
    serializer_class = InstituteSerializer
    permission_classes = [IsWithinSameCompany]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['company']
    ordering_fields = ['name', 'created_at']

    def get_serializer_class(self):
        if self.action == 'create':
            return InstituteCreateSerializer
        return InstituteSerializer

    def get_queryset(self):
        if self.request.user.is_superuser:
            return Institute.objects.all()
        return Institute.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        if self.request.user.is_superuser:
            company_id = self.request.query_params.get('company_id')
            if company_id:
                serializer.save(company_id=company_id)
            else:
                serializer.save()
        elif self.request.user.company:
            serializer.save(company=self.request.user.company)
        else:
            serializer.save()


class StageViewSet(viewsets.ModelViewSet):
    queryset = Stage.objects.all()
    serializer_class = StageSerializer
    permission_classes = [CanManageStages]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['company', 'is_active']
    ordering_fields = ['order', 'name']

    def get_queryset(self):
        if self.request.user.is_superuser:
            return Stage.objects.all()
        return Stage.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        if self.request.user.is_superuser:
            company_id = self.request.query_params.get('company_id')
            if company_id:
                serializer.save(company_id=company_id)
            else:
                serializer.save()
        elif self.request.user.company:
            serializer.save(company=self.request.user.company)
        else:
            serializer.save()


class SubStageViewSet(viewsets.ModelViewSet):
    queryset = SubStage.objects.all()
    serializer_class = SubStageSerializer
    permission_classes = [CanManageStages]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['stage', 'is_active']
    ordering_fields = ['order', 'name']

    def get_queryset(self):
        if self.request.user.is_superuser:
            company_id = self.request.query_params.get('company_id')
            if company_id:
                return SubStage.objects.filter(
                    models.Q(stage__company_id=company_id) | models.Q(stage__isnull=True)
                )
            else:
                # Superusers can see all sub-stages if no company_id is specified
                return SubStage.objects.all()
        return SubStage.objects.filter(
            models.Q(stage__company=self.request.user.company) | models.Q(stage__isnull=True)
        )

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)


class SourceViewSet(viewsets.ModelViewSet):
    queryset = Source.objects.all()
    serializer_class = SourceSerializer
    permission_classes = [CanManageStages]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['company', 'is_active']
    ordering_fields = ['name']

    def get_queryset(self):
        if self.request.user.is_superuser:
            return Source.objects.all()
        return Source.objects.filter(company=self.request.user.company)

    def perform_create(self, serializer):
        if self.request.user.is_superuser:
            company_id = self.request.query_params.get('company_id')
            if company_id:
                serializer.save(company_id=company_id)
            else:
                serializer.save()
        elif self.request.user.company:
            serializer.save(company=self.request.user.company)
        else:
            serializer.save()


class LeadViewSet(viewsets.ModelViewSet):
    queryset = Lead.objects.all()
    permission_classes = [CanManageLeads]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['company', 'location', 'assigned_to', 'stage_id', 'sub_stage_id', 'source_id', 'is_active', 'upload_batch']
    ordering_fields = ['created_at', 'updated_at', 'first_name', 'last_name']

    def get_serializer_class(self):
        if self.action == 'create':
            return LeadCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return LeadUpdateSerializer
        return LeadSerializer

    def get_queryset(self):
        if self.request.user.is_superuser:
            return Lead.objects.all()
        elif self.request.user.role == 'C_ADMIN':
            return Lead.objects.filter(company=self.request.user.company)
        elif self.request.user.role == 'MANAGER':
            return Lead.objects.filter(company=self.request.user.company, location=self.request.user.location)
        elif self.request.user.role == 'AGENT':
            return Lead.objects.filter(company=self.request.user.company, assigned_to=self.request.user)
        return Lead.objects.none()

    def perform_create(self, serializer):
        if self.request.user.is_superuser:
            company_id = self.request.query_params.get('company_id')
            if company_id:
                serializer.save(
                    company_id=company_id,
                    created_by=self.request.user
                )
            else:
                serializer.save(created_by=self.request.user)
        else:
            if self.request.user.role == 'MANAGER':
                serializer.save(
                    company=self.request.user.company,
                    location=self.request.user.location,
                    created_by=self.request.user
                )
            else:
                serializer.save(
                    company=self.request.user.company,
                    created_by=self.request.user
                )

    def perform_update(self, serializer):
        # Get the lead instance before update
        lead = self.get_object()

        # Store old values for comparison
        old_stage_id = lead.stage_id
        old_sub_stage_id = lead.sub_stage_id
        old_assigned_to = lead.assigned_to

        # Perform the update
        updated_lead = serializer.save()

        # Create activities for changes
        activities_to_create = []

        # Check for stage changes
        if old_stage_id != updated_lead.stage_id or old_sub_stage_id != updated_lead.sub_stage_id:
            # Get stage names for description
            old_stage_name = None
            new_stage_name = None
            old_sub_stage_name = None
            new_sub_stage_name = None

            if old_stage_id:
                try:
                    old_stage = Stage.objects.get(id=old_stage_id)
                    old_stage_name = old_stage.name
                except Stage.DoesNotExist:
                    pass

            if updated_lead.stage_id:
                try:
                    new_stage = Stage.objects.get(id=updated_lead.stage_id)
                    new_stage_name = new_stage.name
                except Stage.DoesNotExist:
                    pass

            if old_sub_stage_id:
                try:
                    old_sub_stage = SubStage.objects.get(id=old_sub_stage_id)
                    old_sub_stage_name = old_sub_stage.name
                except SubStage.DoesNotExist:
                    pass

            if updated_lead.sub_stage_id:
                try:
                    new_sub_stage = SubStage.objects.get(id=updated_lead.sub_stage_id)
                    new_sub_stage_name = new_sub_stage.name
                except SubStage.DoesNotExist:
                    pass

            # Create description
            changes = []
            if old_stage_name != new_stage_name:
                changes.append(f"Stage: {old_stage_name or 'None'} → {new_stage_name or 'None'}")
            if old_sub_stage_name != new_sub_stage_name:
                changes.append(f"Sub-Stage: {old_sub_stage_name or 'None'} → {new_sub_stage_name or 'None'}")

            if changes:
                description = "Stage changed: " + "; ".join(changes)
                activities_to_create.append({
                    'activity_type': 'stage_change',
                    'description': description,
                    'metadata': {
                        'old_stage_id': old_stage_id,
                        'new_stage_id': updated_lead.stage_id,
                        'old_sub_stage_id': old_sub_stage_id,
                        'new_sub_stage_id': updated_lead.sub_stage_id,
                        'old_stage_name': old_stage_name,
                        'new_stage_name': new_stage_name,
                        'old_sub_stage_name': old_sub_stage_name,
                        'new_sub_stage_name': new_sub_stage_name,
                    }
                })

        # Check for assignment changes
        if old_assigned_to != updated_lead.assigned_to:
            old_assignee_name = old_assigned_to.get_full_name() if old_assigned_to else 'Unassigned'
            new_assignee_name = updated_lead.assigned_to.get_full_name() if updated_lead.assigned_to else 'Unassigned'

            description = f"Lead assigned: {old_assignee_name} → {new_assignee_name}"
            activities_to_create.append({
                'activity_type': 'assignment',
                'description': description,
                'metadata': {
                    'old_assigned_to': old_assigned_to.id if old_assigned_to else None,
                    'new_assigned_to': updated_lead.assigned_to.id if updated_lead.assigned_to else None,
                    'old_assignee_name': old_assignee_name,
                    'new_assignee_name': new_assignee_name,
                }
            })

        # Create the activities
        for activity_data in activities_to_create:
            LeadActivity.objects.create(
                lead=updated_lead,
                user=self.request.user,
                **activity_data
            )

    @action(detail=True, methods=['post'])
    def add_activity(self, request, pk=None):
        lead = self.get_object()
        serializer = LeadActivitySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(lead=lead, user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def my_leads(self, request):
        if request.user.role == 'AGENT':
            leads = Lead.objects.filter(assigned_to=request.user)
        elif request.user.role == 'MANAGER':
            leads = Lead.objects.filter(company=request.user.company, location=request.user.location)
        elif request.user.role == 'C_ADMIN':
            leads = Lead.objects.filter(company=request.user.company)
        else:
            leads = Lead.objects.none()

        serializer = self.get_serializer(leads, many=True)
        return Response(serializer.data)

    def destroy(self, request, *args, **kwargs):
        # Prevent agents from deleting leads
        if request.user.role == 'AGENT':
            return Response(
                {'error': 'Agents are not allowed to delete leads.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().destroy(request, *args, **kwargs)

    @action(detail=False, methods=['post'])
    def bulk_upload(self, request):
        if 'file' not in request.FILES:
            return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)

        csv_file = request.FILES['file']
        if not csv_file.name.endswith('.csv'):
            return Response({'error': 'File must be a CSV'}, status=status.HTTP_400_BAD_REQUEST)

        # Read CSV content
        file_data = csv_file.read().decode('utf-8')
        csv_reader = csv.DictReader(io.StringIO(file_data))

        # Count total rows
        rows = list(csv_reader)
        total_rows = len(rows)

        # Create bulk upload history record
        upload_history = BulkUploadHistory.objects.create(
            company=request.user.company,
            location=request.user.location if request.user.role == 'MANAGER' else None,
            uploaded_by=request.user,
            file_name=csv_file.name,
            total_rows=total_rows,
        )

        success_count = 0
        errors = []

        for row_num, row in enumerate(rows, start=2):  # Start at 2 because row 1 is header
            try:
                # Map CSV columns to lead data
                lead_data = {
                    'first_name': row.get('first_name', '').strip(),
                    'last_name': row.get('last_name', '').strip(),
                    'email': row.get('email', '').strip(),
                    'phone': row.get('phone', '').strip(),
                    'address': row.get('address', '').strip(),
                    'notes': row.get('notes', '').strip(),
                    'created_via': 'bulk',
                    'upload_batch': upload_history.id,
                }

                # Handle next_followup_date parsing
                followup_date_str = row.get('next_followup_date', '').strip()
                if followup_date_str:
                    try:
                        # Try parsing as YYYY-MM-DD format first
                        parsed_date = datetime.strptime(followup_date_str, '%Y-%m-%d')
                        # Convert to ISO format with time component
                        lead_data['next_followup_date'] = parsed_date.strftime('%Y-%m-%dT%H:%M:%S')
                    except ValueError:
                        try:
                            # Try parsing as MM/DD/YYYY format
                            parsed_date = datetime.strptime(followup_date_str, '%m/%d/%Y')
                            lead_data['next_followup_date'] = parsed_date.strftime('%Y-%m-%dT%H:%M:%S')
                        except ValueError:
                            # If parsing fails, skip the date field
                            pass

                # Validate required fields
                if not lead_data['first_name'] or not lead_data['last_name'] or not lead_data['email']:
                    errors.append(f"Row {row_num}: Missing required fields (first_name, last_name, email)")
                    continue

                # Company and location will be set during save
                if not (request.user.role == 'MANAGER' or request.user.role == 'C_ADMIN'):
                    errors.append(f"Row {row_num}: Insufficient permissions")
                    continue

                # Handle program lookup by name (optional)
                program_name = row.get('program', '').strip()
                if program_name:
                    try:
                        program = Program.objects.get(name=program_name, company=request.user.company)
                        lead_data['program'] = program.id
                    except Program.DoesNotExist:
                        # Skip program assignment if not found, but don't fail the row
                        pass

                # Handle stage lookup by name (optional)
                stage_name = row.get('stage', '').strip()
                stage = None
                if stage_name:
                    try:
                        stage = Stage.objects.get(name=stage_name, company=request.user.company)
                        lead_data['stage_id'] = stage.id
                    except Stage.DoesNotExist:
                        # Skip stage assignment if not found
                        pass

                # Handle sub-stage lookup by name (optional)
                sub_stage_name = row.get('sub_stage', '').strip()
                if sub_stage_name and stage:
                    try:
                        sub_stage = SubStage.objects.get(name=sub_stage_name, stage=stage)
                        lead_data['sub_stage_id'] = sub_stage.id
                    except SubStage.DoesNotExist:
                        # Skip sub-stage assignment if not found
                        pass

                # Handle source lookup by name (optional)
                source_name = row.get('source', '').strip()
                if source_name:
                    try:
                        source = Source.objects.get(name=source_name, company=request.user.company)
                        lead_data['source_id'] = source.id
                    except Source.DoesNotExist:
                        # Skip source assignment if not found
                        pass

                # Create the lead
                serializer = LeadCreateSerializer(data=lead_data)
                if serializer.is_valid():
                    # Set company and location based on user role
                    if request.user.role == 'MANAGER':
                        serializer.save(
                            company=request.user.company,
                            location=request.user.location,
                            created_by=request.user
                        )
                    else:  # C_ADMIN or SUPERUSER
                        serializer.save(
                            company=request.user.company,
                            created_by=request.user
                        )
                    success_count += 1
                else:
                    error_messages = [f"{field}: {', '.join(errors)}" for field, errors in serializer.errors.items()]
                    errors.append(f"Row {row_num}: {'; '.join(error_messages)}")

            except Exception as e:
                errors.append(f"Row {row_num}: {str(e)}")

        # Update the history record with final counts
        upload_history.successful_leads = success_count
        upload_history.failed_rows = len(errors)
        upload_history.errors = errors if errors else None
        upload_history.save()

        return Response({
            'upload_id': upload_history.id,
            'success_count': success_count,
            'error_count': len(errors),
            'errors': errors[:50],  # Limit errors to first 50
            'message': f'Bulk upload completed. {success_count} leads created successfully.'
        })


class LeadActivityViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = LeadActivity.objects.all()
    serializer_class = LeadActivitySerializer
    permission_classes = [CanManageLeads]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['lead', 'user', 'activity_type']
    ordering_fields = ['created_at']

    def get_queryset(self):
        if self.request.user.is_superuser:
            return LeadActivity.objects.all()
        elif self.request.user.role == 'C_ADMIN':
            return LeadActivity.objects.filter(lead__company=self.request.user.company)
        elif self.request.user.role == 'MANAGER':
            return LeadActivity.objects.filter(lead__company=self.request.user.company, lead__location=self.request.user.location)
        elif self.request.user.role == 'AGENT':
            return LeadActivity.objects.filter(lead__company=self.request.user.company)
        return LeadActivity.objects.none()


class BulkUploadHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = BulkUploadHistory.objects.all()
    serializer_class = BulkUploadHistorySerializer
    permission_classes = [CanManageLeads]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['company', 'location', 'uploaded_by']
    ordering_fields = ['created_at']

    def get_queryset(self):
        if self.request.user.is_superuser:
            return BulkUploadHistory.objects.all()
        elif self.request.user.role == 'C_ADMIN':
            return BulkUploadHistory.objects.filter(company=self.request.user.company)
        elif self.request.user.role == 'MANAGER':
            return BulkUploadHistory.objects.filter(company=self.request.user.company, location=self.request.user.location)
        return BulkUploadHistory.objects.none()

    @action(detail=True, methods=['get'])
    def leads(self, request, pk=None):
        """Get all leads from a specific bulk upload batch"""
        upload_history = self.get_object()
        leads = Lead.objects.filter(upload_batch=upload_history)
        serializer = LeadSerializer(leads, many=True)
        return Response(serializer.data)
