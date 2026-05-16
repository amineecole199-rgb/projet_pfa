from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('mouvements', views.MouvementStockViewSet)
router.register('alertes', views.AlerteStockViewSet)

urlpatterns = router.urls
