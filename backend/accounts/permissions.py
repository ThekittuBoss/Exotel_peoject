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
        return request.user.role in ['C_ADMIN', 'MANAGER', 'AGENT']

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
