from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Reception, LigneReception
from .serializers import ReceptionSerializer, ReceptionCreateSerializer, LigneReceptionSerializer


class ReceptionViewSet(viewsets.ModelViewSet):
    queryset = Reception.objects.select_related(
        'commande__fournisseur', 'receptionnaire'
    ).prefetch_related('lignes__ligne_commande__article').all()
    filterset_fields = ['statut', 'type_reception', 'commande']
    search_fields = ['numero']

    def get_serializer_class(self):
        if self.action == 'create':
            return ReceptionCreateSerializer
        return ReceptionSerializer

    @action(detail=True, methods=['post'])
    def valider(self, request, pk=None):
        """Valide la réception et met à jour les stocks."""
        reception = self.get_object()
        if reception.statut != Reception.Statut.EN_COURS:
            return Response({'error': 'Seule une réception en cours peut être validée.'}, status=status.HTTP_400_BAD_REQUEST)
        reception.statut = Reception.Statut.VALIDEE
        reception.save()

        # Update commande status
        commande = reception.commande
        all_complete = all(l.est_complete for l in commande.lignes.all())
        if all_complete:
            commande.statut = commande.Statut.RECUE
        else:
            commande.statut = commande.Statut.PARTIELLE
        commande.save()

        return Response(ReceptionSerializer(reception).data)

    @action(detail=True, methods=['post'])
    def annuler(self, request, pk=None):
        reception = self.get_object()
        if reception.statut != Reception.Statut.EN_COURS:
            return Response({'error': 'Seule une réception en cours peut être annulée.'}, status=status.HTTP_400_BAD_REQUEST)
        reception.statut = Reception.Statut.ANNULEE
        reception.save()
        return Response(ReceptionSerializer(reception).data)


class LigneReceptionViewSet(viewsets.ModelViewSet):
    queryset = LigneReception.objects.select_related('reception', 'ligne_commande__article').all()
    serializer_class = LigneReceptionSerializer
    filterset_fields = ['reception']
