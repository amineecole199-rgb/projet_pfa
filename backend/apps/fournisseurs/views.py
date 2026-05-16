from rest_framework import viewsets
from .models import Fournisseur
from .serializers import FournisseurSerializer


class FournisseurViewSet(viewsets.ModelViewSet):
    queryset = Fournisseur.objects.all()
    serializer_class = FournisseurSerializer
    filterset_fields = ['actif', 'ville']
    search_fields = ['raison_sociale', 'contact', 'email', 'specialites']
