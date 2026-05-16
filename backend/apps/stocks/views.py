from rest_framework import viewsets, mixins
from .models import MouvementStock, AlerteStock
from .serializers import MouvementStockSerializer, AlerteStockSerializer


class MouvementStockViewSet(viewsets.ReadOnlyModelViewSet):
    """Mouvements de stock en lecture seule (créés automatiquement par le système)."""
    queryset = MouvementStock.objects.select_related('article').all()
    serializer_class = MouvementStockSerializer
    filterset_fields = ['article', 'type_mouvement']
    search_fields = ['article__reference', 'reference']


class AlerteStockViewSet(viewsets.ModelViewSet):
    queryset = AlerteStock.objects.select_related('article').all()
    serializer_class = AlerteStockSerializer
    filterset_fields = ['statut', 'article']
