from rest_framework import serializers
from .models import Program, Institute, Stage, SubStage, Lead, LeadActivity, Source, BulkUploadHistory
from accounts.models import User


class ProgramSerializer(serializers.ModelSerializer):
    institute_name = serializers.CharField(source='institute.name', read_only=True)

    class Meta:
        model = Program
        fields = ['id', 'company', 'name', 'code', 'duration', 'fees', 'institute', 'institute_name', 'batch', 'created_at', 'updated_at']
        read_only_fields = ['company', 'created_at', 'updated_at']


class ProgramCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Program
        fields = ['id', 'company', 'name', 'code', 'duration', 'fees', 'institute', 'batch', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class InstituteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Institute
        fields = ['id', 'company', 'name', 'code', 'city', 'created_at', 'updated_at']
        read_only_fields = ['company', 'created_at', 'updated_at']


class InstituteCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Institute
        fields = ['id', 'company', 'name', 'code', 'city', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class SubStageSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubStage
        fields = ['id', 'company', 'stage', 'name', 'order', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['company', 'created_at', 'updated_at']


class SourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Source
        fields = ['id', 'company', 'name', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['company', 'created_at', 'updated_at']


class StageSerializer(serializers.ModelSerializer):
    sub_stages = SubStageSerializer(many=True, read_only=True)

    class Meta:
        model = Stage
        fields = ['id', 'company', 'name', 'order', 'requires_followup', 'is_active', 'sub_stages', 'created_at', 'updated_at']
        read_only_fields = ['company', 'created_at', 'updated_at']


class LeadActivitySerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)

    class Meta:
        model = LeadActivity
        fields = ['id', 'lead', 'user', 'user_name', 'activity_type', 'description', 'metadata', 'created_at']
        read_only_fields = ['user', 'created_at']


class LeadSerializer(serializers.ModelSerializer):
    stage_name = serializers.SerializerMethodField()
    sub_stage_name = serializers.SerializerMethodField()
    source_name = serializers.SerializerMethodField()
    assigned_to_name = serializers.CharField(source='assigned_to.get_full_name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    program_name = serializers.CharField(source='program.name', read_only=True)
    activities = LeadActivitySerializer(many=True, read_only=True)

    class Meta:
        model = Lead
        fields = [
            'id', 'company', 'location', 'assigned_to', 'assigned_to_name', 'created_by', 'created_by_name',
            'first_name', 'last_name', 'email', 'phone', 'address',
            'program', 'program_name', 'stage_id', 'stage_name', 'sub_stage_id', 'sub_stage_name', 'source_id', 'source_name',
            'next_followup_date', 'notes', 'is_active', 'activities', 'created_at', 'updated_at'
        ]
        read_only_fields = ['company', 'created_by', 'created_at', 'updated_at']

    def get_stage_name(self, obj):
        if obj.stage_id:
            try:
                return Stage.objects.get(id=obj.stage_id).name
            except Stage.DoesNotExist:
                return None
        return None

    def get_sub_stage_name(self, obj):
        if obj.sub_stage_id:
            try:
                return SubStage.objects.get(id=obj.sub_stage_id).name
            except SubStage.DoesNotExist:
                return None
        return None

    def get_source_name(self, obj):
        if obj.source_id:
            try:
                return Source.objects.get(id=obj.source_id).name
            except Source.DoesNotExist:
                return None
        return None


class LeadCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = [
            'location', 'assigned_to', 'first_name', 'last_name', 'email', 'phone', 'address',
            'program', 'stage_id', 'sub_stage_id', 'source_id', 'next_followup_date', 'notes'
        ]

    def validate_assigned_to(self, value):
        if value:
            if isinstance(value, User):
                user = value
            else:
                try:
                    user = User.objects.get(id=value)
                except User.DoesNotExist:
                    raise serializers.ValidationError("Invalid user ID.")
            if not self.context['request'].user.is_superuser and user.company != self.context['request'].user.company:
                raise serializers.ValidationError("Cannot assign to user from different company.")
            return user
        return value

    def validate(self, data):
        # Validate next_followup_date if stage requires followup
        stage_id = data.get('stage_id')
        if stage_id:
            try:
                stage = Stage.objects.get(id=stage_id)
                if stage.requires_followup and not data.get('next_followup_date'):
                    raise serializers.ValidationError("next_followup_date is required for this stage.")
            except Stage.DoesNotExist:
                raise serializers.ValidationError("Invalid stage_id.")
        return data


class BulkUploadHistorySerializer(serializers.ModelSerializer):
    uploaded_by_name = serializers.CharField(source='uploaded_by.get_full_name', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    location_name = serializers.CharField(source='location.name', read_only=True)

    class Meta:
        model = BulkUploadHistory
        fields = ['id', 'company', 'company_name', 'location', 'location_name', 'uploaded_by', 'uploaded_by_name', 'file_name', 'total_rows', 'successful_leads', 'failed_rows', 'errors', 'created_at', 'updated_at']
        read_only_fields = ['company', 'created_at', 'updated_at']


class LeadUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = ['first_name', 'last_name', 'email', 'phone', 'address', 'location', 'assigned_to', 'program', 'stage_id', 'sub_stage_id', 'source_id', 'next_followup_date', 'notes', 'is_active']

    def validate_assigned_to(self, value):
        if value:
            if isinstance(value, User):
                user = value
            else:
                try:
                    user = User.objects.get(id=value)
                except User.DoesNotExist:
                    raise serializers.ValidationError("Invalid user ID.")
            if user.company != self.context['request'].user.company:
                raise serializers.ValidationError("Cannot assign to user from different company.")
            # For agents, restrict assignment to same location
            if self.context['request'].user.role == 'AGENT':
                if user.location != self.context['request'].user.location:
                    raise serializers.ValidationError("Agents can only assign leads to users in the same location.")
            return user
        return value

    def validate(self, data):
        # Validate next_followup_date if stage requires followup
        stage_id = data.get('stage_id')
        if stage_id:
            try:
                stage = Stage.objects.get(id=stage_id)
                if stage.requires_followup and not data.get('next_followup_date'):
                    raise serializers.ValidationError("next_followup_date is required for this stage.")
            except Stage.DoesNotExist:
                raise serializers.ValidationError("Invalid stage_id.")
        return data
