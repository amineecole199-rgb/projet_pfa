from rest_framework import serializers
from .models import Fournisseur


class FournisseurSerializer(serializers.ModelSerializer):
    nb_commandes = serializers.IntegerField(source='commandes.count', read_only=True)

    class Meta:
        model = Fournisseur
        fields = '__all__'
        read_only_fields = ['date_creation', 'date_modification']
