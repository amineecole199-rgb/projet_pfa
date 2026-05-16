from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Consultation, DevisFournisseur
from .serializers import ConsultationSerializer, ConsultationCreateSerializer, DevisFournisseurSerializer

class ConsultationViewSet(viewsets.ModelViewSet):
    queryset = Consultation.objects.select_related('demande', 'acheteur').prefetch_related('devis__fournisseur').all()
    filterset_fields = ['statut', 'demande', 'acheteur']
    search_fields = ['numero']

    def get_serializer_class(self):
        if self.action == 'create':
            return ConsultationCreateSerializer
        return ConsultationSerializer

    @action(detail=True, methods=['post'])
    def cloturer(self, request, pk=None):
        consultation = self.get_object()
        if consultation.statut != Consultation.Statut.EN_COURS:
            return Response({'error': 'La consultation n\'est pas en cours.'}, status=status.HTTP_400_BAD_REQUEST)
        consultation.statut = Consultation.Statut.CLOTUREE
        consultation.save()
        return Response(ConsultationSerializer(consultation).data)


class DevisFournisseurViewSet(viewsets.ModelViewSet):
    queryset = DevisFournisseur.objects.select_related('consultation', 'fournisseur').all()
    serializer_class = DevisFournisseurSerializer
    filterset_fields = ['consultation', 'fournisseur', 'statut']

    @action(detail=True, methods=['post'])
    def retenir(self, request, pk=None):
        """Retient ce devis, rejette les autres et clôture la consultation."""
        devis = self.get_object()
        consultation = devis.consultation
        
        if consultation.statut != Consultation.Statut.EN_COURS:
            return Response({'error': 'La consultation associée n\'est pas en cours.'}, status=status.HTTP_400_BAD_REQUEST)

        # Retenir ce devis
        devis.statut = DevisFournisseur.Statut.RETENU
        devis.save()

        # Rejeter les autres
        consultation.devis.exclude(id=devis.id).update(statut=DevisFournisseur.Statut.REJETE)

        # Clôturer la consultation
        consultation.statut = Consultation.Statut.CLOTUREE
        consultation.save()

        return Response(DevisFournisseurSerializer(devis).data)
