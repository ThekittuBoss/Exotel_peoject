from django.db import models
from django.utils import timezone
from accounts.models import Company, User, Location


class Program(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='programs')
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=50, blank=True, null=True)
    duration = models.CharField(max_length=50, blank=True, null=True)  # e.g., "2 years", "6 months"
    fees = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    institute = models.ForeignKey('Institute', on_delete=models.SET_NULL, blank=True, null=True, related_name='programs')
    batch = models.CharField(max_length=50, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('company', 'name')

    def __str__(self):
        return f"{self.name} ({self.company.name})"


class Institute(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='institutes')
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=50, blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('company', 'name')

    def __str__(self):
        return f"{self.name} ({self.company.name})"


class Stage(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='stages')
    name = models.CharField(max_length=100)
    order = models.PositiveIntegerField(default=0)
    requires_followup = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('company', 'name')
        ordering = ['order']

    def __str__(self):
        return f"{self.name} ({self.company.name})"


class SubStage(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, blank=True, null=True, related_name='sub_stages')
    stage = models.ForeignKey(Stage, on_delete=models.CASCADE, blank=True, null=True, related_name='sub_stages')
    name = models.CharField(max_length=100)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('company', 'stage', 'name')
        ordering = ['order']

    def __str__(self):
        if self.stage:
            return f"{self.name} ({self.stage.name})"
        return f"{self.name} (No Stage)"


class Source(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='sources')
    name = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('company', 'name')

    def __str__(self):
        return f"{self.name} ({self.company.name})"


class BulkUploadHistory(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='bulk_uploads')
    location = models.ForeignKey(Location, on_delete=models.SET_NULL, blank=True, null=True, related_name='bulk_uploads')
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, blank=True, null=True, related_name='bulk_uploads')

    # Upload details
    file_name = models.CharField(max_length=255)
    total_rows = models.PositiveIntegerField()
    successful_leads = models.PositiveIntegerField(default=0)
    failed_rows = models.PositiveIntegerField(default=0)
    errors = models.JSONField(blank=True, null=True)  # List of error details with row numbers and reasons

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Bulk Upload by {self.uploaded_by} on {self.created_at.strftime('%Y-%m-%d %H:%M')}"


class Lead(models.Model):
    company = models.ForeignKey(Company, on_delete=models.SET_NULL, blank=True, null=True, related_name='leads')
    location = models.ForeignKey(Location, on_delete=models.SET_NULL, blank=True, null=True, related_name='leads')
    assigned_to = models.ForeignKey(User, on_delete=models.SET_NULL, blank=True, null=True, related_name='assigned_leads')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, blank=True, null=True, related_name='created_leads')

    # Basic fields
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.TextField(blank=True, null=True)

    # Program
    program = models.ForeignKey(Program, on_delete=models.SET_NULL, blank=True, null=True, related_name='leads')

    # Stage and SubStage (using plain integer IDs instead of ForeignKey)
    stage_id = models.PositiveIntegerField(blank=True, null=True)
    sub_stage_id = models.PositiveIntegerField(blank=True, null=True)
    source_id = models.PositiveIntegerField(blank=True, null=True)

    # Follow-up
    next_followup_date = models.DateTimeField(blank=True, null=True)

    # Notes
    notes = models.TextField(blank=True, null=True)

    # Bulk upload tracking
    created_via = models.CharField(max_length=50, default='manual')  # 'manual' or 'bulk'
    upload_batch = models.ForeignKey(BulkUploadHistory, on_delete=models.SET_NULL, blank=True, null=True, related_name='leads')

    # Status
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        company_name = self.company.name if self.company else 'No Company'
        return f"{self.first_name} {self.last_name or ''} ({company_name})"


class LeadActivity(models.Model):
    ACTIVITY_TYPES = [
        ('note', 'Note'),
        ('call', 'Call'),
        ('email', 'Email'),
        ('meeting', 'Meeting'),
        ('stage_change', 'Stage Change'),
        ('assignment', 'Assignment'),
    ]

    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, related_name='activities')
    user = models.ForeignKey(User, on_delete=models.SET_NULL, blank=True, null=True)
    activity_type = models.CharField(max_length=20, choices=ACTIVITY_TYPES)
    description = models.TextField()
    metadata = models.JSONField(blank=True, null=True)  # Additional data like call duration, etc.
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.activity_type} - {self.lead} by {self.user}"
