from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('consultations', views.ConsultationViewSet)
router.register('devis', views.DevisFournisseurViewSet)

urlpatterns = router.urls
