from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'programs', views.ProgramViewSet)
router.register(r'institutes', views.InstituteViewSet)
router.register(r'stages', views.StageViewSet)
router.register(r'sub-stages', views.SubStageViewSet)
router.register(r'sources', views.SourceViewSet)
router.register(r'leads', views.LeadViewSet)
router.register(r'activities', views.LeadActivityViewSet)
router.register(r'bulk-upload-history', views.BulkUploadHistoryViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
