from rest_framework.permissions import BasePermission


class IsSuperUser(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_superuser


class IsCompanyAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.role == 'C_ADMIN'


class IsManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.role == 'MANAGER'


class IsAgent(BasePermission):
    def has_permission(self, request, view):
        return request.user.role == 'AGENT'


class IsSuperUserOrCompanyAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_superuser or request.user.role == 'C_ADMIN'


class IsWithinSameCompany(BasePermission):
    def has_permission(self, request, view):
        if request.user.is_superuser:
            return True
        return request.user.role in ['C_ADMIN', 'MANAGER', 'AGENT'] and request.user.company is not None

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        if hasattr(obj, 'company') and obj.company and request.user.company:
            return obj.company == request.user.company
        return False


class IsWithinSameLocation(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        if hasattr(obj, 'location'):
            return obj.location == request.user.location
        if hasattr(obj, 'company'):
            return obj.company == request.user.company
        return False


class CanManageMetadata(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_superuser


class CanManageStages(BasePermission):
    def has_permission(self, request, view):
        if request.user.is_superuser:
            return True
        return request.user.role in ['C_ADMIN', 'MANAGER', 'AGENT']

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        # Handle SubStage objects
        if hasattr(obj, 'stage'):
            # If SubStage has a stage, check the stage's company
            if obj.stage:
                return obj.stage.company == request.user.company
            # If SubStage has no stage, allow if user is from same company (they can create/manage unassigned sub-stages)
            return request.user.company is not None
        # Handle Stage objects
        if hasattr(obj, 'company') and obj.company and request.user.company:
            return obj.company == request.user.company
        return False


class CanManageLeads(BasePermission):
    def has_permission(self, request, view):
        if request.user.is_superuser:
            return True
        return request.user.role in ['C_ADMIN', 'MANAGER', 'AGENT']

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        if hasattr(obj, 'company') and obj.company and request.user.company:
            if request.user.role == 'C_ADMIN':
                return obj.company == request.user.company
            elif request.user.role == 'MANAGER':
                return obj.company == request.user.company
            elif request.user.role == 'AGENT':
                return obj.company == request.user.company
        return False
