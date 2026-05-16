from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('commandes', views.CommandeAchatViewSet)
router.register('lignes-commande', views.LigneCommandeViewSet)

urlpatterns = router.urls
