from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import DemandeAchat, LigneDemande
from .serializers import DemandeAchatSerializer, DemandeAchatCreateSerializer, LigneDemandeSerializer


class DemandeAchatViewSet(viewsets.ModelViewSet):
    queryset = DemandeAchat.objects.select_related('demandeur', 'valideur').prefetch_related('lignes__article').all()
    filterset_fields = ['statut', 'priorite', 'demandeur']
    search_fields = ['numero', 'justification']

    def get_serializer_class(self):
        if self.action == 'create':
            return DemandeAchatCreateSerializer
        return DemandeAchatSerializer

    @action(detail=True, methods=['post'])
    def soumettre(self, request, pk=None):
        """Soumet la demande pour validation."""
        demande = self.get_object()
        if demande.statut != DemandeAchat.Statut.BROUILLON:
            return Response({'error': 'Seul un brouillon peut être soumis.'}, status=status.HTTP_400_BAD_REQUEST)
        if not demande.lignes.exists():
            return Response({'error': 'La demande doit contenir au moins une ligne.'}, status=status.HTTP_400_BAD_REQUEST)
        demande.statut = DemandeAchat.Statut.SOUMISE
        demande.save()
        return Response(DemandeAchatSerializer(demande).data)

    @action(detail=True, methods=['post'])
    def valider(self, request, pk=None):
        """Valide la demande (rôle Validateur requis)."""
        demande = self.get_object()
        if demande.statut != DemandeAchat.Statut.SOUMISE:
            return Response({'error': 'Seule une demande soumise peut être validée.'}, status=status.HTTP_400_BAD_REQUEST)
        demande.statut = DemandeAchat.Statut.VALIDEE
        demande.valideur = request.user
        demande.date_validation = timezone.now()
        demande.commentaire_validation = request.data.get('commentaire', '')
        demande.save()
        return Response(DemandeAchatSerializer(demande).data)

    @action(detail=True, methods=['post'])
    def rejeter(self, request, pk=None):
        """Rejette la demande avec un commentaire obligatoire."""
        demande = self.get_object()
        if demande.statut != DemandeAchat.Statut.SOUMISE:
            return Response({'error': 'Seule une demande soumise peut être rejetée.'}, status=status.HTTP_400_BAD_REQUEST)
        commentaire = request.data.get('commentaire', '')
        if not commentaire:
            return Response({'error': 'Un commentaire est obligatoire pour un rejet.'}, status=status.HTTP_400_BAD_REQUEST)
        demande.statut = DemandeAchat.Statut.REJETEE
        demande.valideur = request.user
        demande.date_validation = timezone.now()
        demande.commentaire_validation = commentaire
        demande.save()
        return Response(DemandeAchatSerializer(demande).data)

    @action(detail=True, methods=['post'])
    def convertir(self, request, pk=None):
        """Convertit une demande validée en commande."""
        demande = self.get_object()
        if demande.statut != DemandeAchat.Statut.VALIDEE:
            return Response({'error': 'Seule une demande validée peut être convertie en commande.'}, status=status.HTTP_400_BAD_REQUEST)
        
        fournisseur_id = request.data.get('fournisseur')
        if not fournisseur_id:
            return Response({'fournisseur': 'Veuillez sélectionner un fournisseur.'}, status=status.HTTP_400_BAD_REQUEST)
            
        from apps.commandes.models import CommandeAchat, LigneCommande
        from apps.fournisseurs.models import Fournisseur
        
        try:
            fournisseur = Fournisseur.objects.get(id=fournisseur_id)
        except Fournisseur.DoesNotExist:
            return Response({'fournisseur': 'Fournisseur invalide.'}, status=status.HTTP_400_BAD_REQUEST)
            
        commande = CommandeAchat.objects.create(
            demande=demande,
            fournisseur=fournisseur,
            acheteur=request.user,
            statut=CommandeAchat.Statut.BROUILLON,
        )
        
        for ligne in demande.lignes.all():
            LigneCommande.objects.create(
                commande=commande,
                article=ligne.article,
                quantite=ligne.quantite,
                prix_unitaire=ligne.article.prix_unitaire_estime or 0
            )
            
        demande.statut = DemandeAchat.Statut.CONVERTIE
        demande.save()
        
        return Response({'message': 'Convertie avec succès', 'commande_id': commande.id}, status=status.HTTP_201_CREATED)


class LigneDemandeViewSet(viewsets.ModelViewSet):
    queryset = LigneDemande.objects.select_related('article', 'demande').all()
    serializer_class = LigneDemandeSerializer
    filterset_fields = ['demande']
