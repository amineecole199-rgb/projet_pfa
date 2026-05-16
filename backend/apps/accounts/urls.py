from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('roles', views.RoleViewSet)
router.register('utilisateurs', views.UtilisateurViewSet)

urlpatterns = router.urls
