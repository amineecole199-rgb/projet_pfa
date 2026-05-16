from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import CommandeAchat, LigneCommande
from .serializers import CommandeAchatSerializer, LigneCommandeSerializer


class CommandeAchatViewSet(viewsets.ModelViewSet):
    queryset = CommandeAchat.objects.select_related(
        'fournisseur', 'acheteur', 'demande'
    ).prefetch_related('lignes__article').all()
    serializer_class = CommandeAchatSerializer
    filterset_fields = ['statut', 'fournisseur', 'acheteur']
    search_fields = ['numero']

    @action(detail=True, methods=['post'])
    def approuver(self, request, pk=None):
        """Approuve la commande (rôle Validateur/Admin)."""
        commande = self.get_object()
        if commande.statut != CommandeAchat.Statut.BROUILLON:
            return Response({'error': 'Seul un brouillon peut être approuvé.'}, status=status.HTTP_400_BAD_REQUEST)
        commande.statut = CommandeAchat.Statut.APPROUVEE
        commande.save()
        return Response(CommandeAchatSerializer(commande).data)

    @action(detail=True, methods=['post'])
    def envoyer(self, request, pk=None):
        """Marque la commande comme envoyée au fournisseur."""
        commande = self.get_object()
        if commande.statut != CommandeAchat.Statut.APPROUVEE:
            return Response({'error': 'Seule une commande approuvée peut être envoyée.'}, status=status.HTTP_400_BAD_REQUEST)
        commande.statut = CommandeAchat.Statut.ENVOYEE
        commande.date_envoi = timezone.now()
        commande.save()
        return Response(CommandeAchatSerializer(commande).data)

    @action(detail=True, methods=['post'])
    def annuler(self, request, pk=None):
        """Annule la commande."""
        commande = self.get_object()
        if commande.statut in (CommandeAchat.Statut.CLOTUREE, CommandeAchat.Statut.ANNULEE):
            return Response({'error': 'Cette commande ne peut plus être annulée.'}, status=status.HTTP_400_BAD_REQUEST)
        commande.statut = CommandeAchat.Statut.ANNULEE
        commande.save()
        return Response(CommandeAchatSerializer(commande).data)

    @action(detail=True, methods=['post'])
    def cloturer(self, request, pk=None):
        """Clôture la commande si toutes les lignes sont réceptionnées."""
        commande = self.get_object()
        if commande.statut not in (CommandeAchat.Statut.RECUE, CommandeAchat.Statut.PARTIELLE):
            return Response({'error': 'Seule une commande reçue peut être clôturée.'}, status=status.HTTP_400_BAD_REQUEST)
        # Check all lines are complete
        for ligne in commande.lignes.all():
            if not ligne.est_complete:
                return Response({'error': f'La ligne {ligne.article.designation} n\'est pas complète ({ligne.quantite_recue}/{ligne.quantite}).'}, status=status.HTTP_400_BAD_REQUEST)
        commande.statut = CommandeAchat.Statut.CLOTUREE
        commande.save()
        return Response(CommandeAchatSerializer(commande).data)


class LigneCommandeViewSet(viewsets.ModelViewSet):
    queryset = LigneCommande.objects.select_related('article', 'commande').all()
    serializer_class = LigneCommandeSerializer
    filterset_fields = ['commande']
