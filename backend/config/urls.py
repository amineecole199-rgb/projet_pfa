"""
URL Configuration — Système de Gestion des Achats et Approvisionnements
Toutes les API sont préfixées par /api/v1/
"""

from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    # Admin Django
    path('admin/', admin.site.urls),

    # Authentification JWT
    path('api/v1/auth/login/', TokenObtainPairView.as_view(), name='token_obtain'),
    path('api/v1/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # API REST par module
    path('api/v1/', include('apps.accounts.urls')),
    path('api/v1/', include('apps.fournisseurs.urls')),
    path('api/v1/', include('apps.articles.urls')),
    path('api/v1/', include('apps.demandes.urls')),
    path('api/v1/', include('apps.commandes.urls')),
    path('api/v1/', include('apps.receptions.urls')),
    path('api/v1/', include('apps.stocks.urls')),
    path('api/v1/', include('apps.audit.urls')),
    path('api/v1/', include('apps.consultations.urls')),
    path('api/v1/dashboard/', include('apps.dashboard.urls')),

    # DRF browsable API login
    path('api-auth/', include('rest_framework.urls')),
]
