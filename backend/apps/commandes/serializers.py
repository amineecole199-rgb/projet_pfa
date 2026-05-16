from rest_framework import serializers
from .models import CommandeAchat, LigneCommande


class LigneCommandeSerializer(serializers.ModelSerializer):
    article_designation = serializers.CharField(source='article.designation', read_only=True)
    montant_ligne = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    reste_a_recevoir = serializers.IntegerField(read_only=True)

    class Meta:
        model = LigneCommande
        fields = '__all__'


class CommandeAchatSerializer(serializers.ModelSerializer):
    lignes = LigneCommandeSerializer(many=True, read_only=True)
    fournisseur_nom = serializers.CharField(source='fournisseur.raison_sociale', read_only=True)
    acheteur_nom = serializers.CharField(source='acheteur.get_full_name', read_only=True)
    statut_display = serializers.CharField(source='get_statut_display', read_only=True)
    montant_total = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)

    class Meta:
        model = CommandeAchat
        fields = '__all__'
        read_only_fields = ['numero', 'date_creation', 'date_modification']
