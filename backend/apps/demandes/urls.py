from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('demandes', views.DemandeAchatViewSet)
router.register('lignes-demande', views.LigneDemandeViewSet)

urlpatterns = router.urls
