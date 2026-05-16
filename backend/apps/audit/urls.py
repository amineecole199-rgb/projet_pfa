from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('journal', views.JournalAuditViewSet)
router.register('notifications', views.NotificationViewSet, basename='notification')

urlpatterns = router.urls
