from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('receptions', views.ReceptionViewSet)
router.register('lignes-reception', views.LigneReceptionViewSet)

urlpatterns = router.urls
