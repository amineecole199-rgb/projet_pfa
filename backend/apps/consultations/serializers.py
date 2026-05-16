from rest_framework import serializers
from .models import Consultation, DevisFournisseur

class DevisFournisseurSerializer(serializers.ModelSerializer):
    fournisseur_nom = serializers.CharField(source='fournisseur.raison_sociale', read_only=True)
    statut_display = serializers.CharField(source='get_statut_display', read_only=True)

    class Meta:
        model = DevisFournisseur
        fields = '__all__'


class ConsultationSerializer(serializers.ModelSerializer):
    devis = DevisFournisseurSerializer(many=True, read_only=True)
    demande_numero = serializers.CharField(source='demande.numero', read_only=True)
    acheteur_nom = serializers.CharField(source='acheteur.get_full_name', read_only=True)
    statut_display = serializers.CharField(source='get_statut_display', read_only=True)

    class Meta:
        model = Consultation
        fields = '__all__'
        read_only_fields = ['numero', 'date_lancement']


class ConsultationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Consultation
        fields = ['demande', 'date_cloture_prevue', 'observations']

    def create(self, validated_data):
        validated_data['acheteur'] = self.context['request'].user
        return super().create(validated_data)
