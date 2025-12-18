from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CompanyViewSet, LocationViewSet, UserViewSet, DashboardViewSet,
    LoginView, MeView
)

router = DefaultRouter()
router.register(r'companies', CompanyViewSet)
router.register(r'locations', LocationViewSet)
router.register(r'users', UserViewSet)
router.register(r'dashboard', DashboardViewSet, basename='dashboard')

urlpatterns = [
    path('auth/login/', LoginView.as_view(), name='token_obtain_pair'),
    path('auth/me/', MeView.as_view(), name='me'),
    path('', include(router.urls)),
]
