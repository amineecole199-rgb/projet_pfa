from rest_framework import serializers
from .models import Categorie, Article


class CategorieSerializer(serializers.ModelSerializer):
    nb_articles = serializers.IntegerField(source='articles.count', read_only=True)

    class Meta:
        model = Categorie
        fields = '__all__'


class ArticleSerializer(serializers.ModelSerializer):
    categorie_nom = serializers.CharField(source='categorie.nom', read_only=True)
    en_alerte = serializers.BooleanField(read_only=True)
    unite_display = serializers.CharField(source='get_unite_display', read_only=True)

    class Meta:
        model = Article
        fields = '__all__'
        read_only_fields = ['date_creation', 'date_modification']

    def create(self, validated_data):
        instance = super().create(validated_data)
        if instance.stock_actuel > 0:
            from apps.stocks.models import MouvementStock
            MouvementStock.objects.create(
                article=instance,
                type_mouvement=MouvementStock.TypeMouvement.ENTREE,
                quantite=instance.stock_actuel,
                stock_avant=0,
                stock_apres=instance.stock_actuel,
                motif="Stock initial à la création"
            )
        return instance

    def update(self, instance, validated_data):
        stock_avant = instance.stock_actuel
        stock_apres = validated_data.get('stock_actuel', stock_avant)
        
        instance = super().update(instance, validated_data)
        
        if stock_avant != stock_apres:
            from apps.stocks.models import MouvementStock
            diff = stock_apres - stock_avant
            type_mouvement = MouvementStock.TypeMouvement.ENTREE if diff > 0 else MouvementStock.TypeMouvement.SORTIE
            MouvementStock.objects.create(
                article=instance,
                type_mouvement=type_mouvement,
                quantite=abs(diff),
                stock_avant=stock_avant,
                stock_apres=stock_apres,
                motif="Ajustement manuel"
            )
        return instance
