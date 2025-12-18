from django.contrib import admin
from .models import Program, Institute, Stage, SubStage, Lead, LeadActivity


@admin.register(Program)
class ProgramAdmin(admin.ModelAdmin):
    list_display = ['name', 'company', 'code', 'institute', 'fees', 'created_at']
    list_filter = ['company', 'institute']
    search_fields = ['name', 'code']


@admin.register(Institute)
class InstituteAdmin(admin.ModelAdmin):
    list_display = ['name', 'company', 'code', 'city', 'created_at']
    list_filter = ['company', 'city']
    search_fields = ['name', 'code']


@admin.register(Stage)
class StageAdmin(admin.ModelAdmin):
    list_display = ['name', 'company', 'order', 'is_active']
    list_filter = ['company', 'is_active']
    search_fields = ['name']
    ordering = ['order']


@admin.register(SubStage)
class SubStageAdmin(admin.ModelAdmin):
    list_display = ['name', 'stage', 'order', 'is_active']
    list_filter = ['stage', 'is_active']
    search_fields = ['name']
    ordering = ['order']


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ['first_name', 'last_name', 'email', 'get_stage_name', 'get_sub_stage_name', 'assigned_to', 'is_active', 'created_at']
    list_filter = ['company', 'location', 'assigned_to', 'is_active']
    search_fields = ['first_name', 'last_name', 'email', 'phone']
    readonly_fields = ['created_by', 'created_at', 'updated_at']

    def get_stage_name(self, obj):
        if obj.stage_id:
            try:
                return Stage.objects.get(id=obj.stage_id).name
            except Stage.DoesNotExist:
                return f"Stage {obj.stage_id} (not found)"
        return "-"
    get_stage_name.short_description = 'Stage'
    get_stage_name.admin_order_field = 'stage_id'

    def get_sub_stage_name(self, obj):
        if obj.sub_stage_id:
            try:
                return SubStage.objects.get(id=obj.sub_stage_id).name
            except SubStage.DoesNotExist:
                return f"SubStage {obj.sub_stage_id} (not found)"
        return "-"
    get_sub_stage_name.short_description = 'Sub Stage'
    get_sub_stage_name.admin_order_field = 'sub_stage_id'


@admin.register(LeadActivity)
class LeadActivityAdmin(admin.ModelAdmin):
    list_display = ['lead', 'activity_type', 'user', 'created_at']
    list_filter = ['activity_type', 'created_at']
    search_fields = ['lead__first_name', 'lead__last_name', 'description']
    readonly_fields = ['created_at']
