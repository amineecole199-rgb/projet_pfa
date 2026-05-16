from rest_framework import serializers
from .models import DemandeAchat, LigneDemande


class LigneDemandeSerializer(serializers.ModelSerializer):
    article_designation = serializers.CharField(source='article.designation', read_only=True)
    article_reference = serializers.CharField(source='article.reference', read_only=True)

    class Meta:
        model = LigneDemande
        fields = '__all__'
        read_only_fields = ['demande']
        validators = []  # Disable UniqueTogetherValidator which requires 'demande' during POST


class DemandeAchatSerializer(serializers.ModelSerializer):
    lignes = LigneDemandeSerializer(many=True, read_only=True)
    demandeur_nom = serializers.CharField(source='demandeur.get_full_name', read_only=True)
    statut_display = serializers.CharField(source='get_statut_display', read_only=True)
    priorite_display = serializers.CharField(source='get_priorite_display', read_only=True)

    class Meta:
        model = DemandeAchat
        fields = '__all__'
        read_only_fields = ['numero', 'date_creation', 'date_modification', 'date_validation', 'valideur']


class DemandeAchatCreateSerializer(serializers.ModelSerializer):
    lignes = LigneDemandeSerializer(many=True)

    class Meta:
        model = DemandeAchat
        fields = ['justification', 'priorite', 'lignes']

    def create(self, validated_data):
        lignes_data = validated_data.pop('lignes')
        demande = DemandeAchat.objects.create(
            demandeur=self.context['request'].user,
            **validated_data,
        )
        for ligne_data in lignes_data:
            LigneDemande.objects.create(demande=demande, **ligne_data)
        return demande
