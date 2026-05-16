from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('categories', views.CategorieViewSet)
router.register('articles', views.ArticleViewSet)

urlpatterns = router.urls
