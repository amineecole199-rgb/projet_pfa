from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Categorie, Article
from .serializers import CategorieSerializer, ArticleSerializer


class CategorieViewSet(viewsets.ModelViewSet):
    queryset = Categorie.objects.all()
    serializer_class = CategorieSerializer
    search_fields = ['nom']


class ArticleViewSet(viewsets.ModelViewSet):
    queryset = Article.objects.select_related('categorie').prefetch_related('fournisseurs').all()
    serializer_class = ArticleSerializer
    filterset_fields = ['categorie', 'unite', 'actif']
    search_fields = ['reference', 'designation']

    @action(detail=False, methods=['get'])
    def en_alerte(self, request):
        """Retourne les articles dont le stock est ≤ au seuil minimal."""
        from django.db.models import F
        articles = Article.objects.filter(stock_actuel__lte=F('seuil_minimal'), actif=True)
        serializer = self.get_serializer(articles, many=True)
        return Response(serializer.data)
