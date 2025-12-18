from django.contrib import admin
from .models import Company, Location, User, ActivityLog

@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'phone', 'is_active', 'created_at')
    search_fields = ('name', 'email')
    list_filter = ('is_active', 'industry', 'business_type')

@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ('name', 'company', 'city', 'state', 'is_active', 'created_at')
    search_fields = ('name', 'company__name')
    list_filter = ('is_active', 'company')

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('email', 'first_name', 'last_name', 'role', 'company', 'is_active', 'is_staff')
    search_fields = ('email', 'first_name', 'last_name')
    list_filter = ('role', 'company', 'is_active', 'is_staff')

@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ('user', 'action_type', 'created_at')
    search_fields = ('user__email', 'action_type')
    list_filter = ('action_type', 'created_at')
