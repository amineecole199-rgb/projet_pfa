from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('fournisseurs', views.FournisseurViewSet)

urlpatterns = router.urls
