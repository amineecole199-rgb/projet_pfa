from rest_framework import serializers
from .models import MouvementStock, AlerteStock


class MouvementStockSerializer(serializers.ModelSerializer):
    article_reference = serializers.CharField(source='article.reference', read_only=True)
    article_designation = serializers.CharField(source='article.designation', read_only=True)
    type_display = serializers.CharField(source='get_type_mouvement_display', read_only=True)

    class Meta:
        model = MouvementStock
        fields = '__all__'
        read_only_fields = ['date']


class AlerteStockSerializer(serializers.ModelSerializer):
    article_reference = serializers.CharField(source='article.reference', read_only=True)
    article_designation = serializers.CharField(source='article.designation', read_only=True)

    class Meta:
        model = AlerteStock
        fields = '__all__'
        read_only_fields = ['date_creation']
