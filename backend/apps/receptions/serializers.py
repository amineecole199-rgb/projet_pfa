from django.utils import timezone
from rest_framework import serializers
from .models import Reception, LigneReception
from apps.commandes.models import CommandeAchat


class LigneReceptionSerializer(serializers.ModelSerializer):
    article_designation = serializers.CharField(
        source='ligne_commande.article.designation', read_only=True
    )
    article_reference = serializers.CharField(
        source='ligne_commande.article.reference', read_only=True
    )
    quantite_commandee = serializers.IntegerField(
        source='ligne_commande.quantite', read_only=True
    )
    ecart = serializers.IntegerField(read_only=True)

    class Meta:
        model = LigneReception
        fields = '__all__'


class ReceptionSerializer(serializers.ModelSerializer):
    lignes = LigneReceptionSerializer(many=True, read_only=True)
    commande_numero = serializers.CharField(source='commande.numero', read_only=True)
    fournisseur_nom = serializers.CharField(source='commande.fournisseur.raison_sociale', read_only=True)
    receptionnaire_nom = serializers.CharField(source='receptionnaire.get_full_name', read_only=True)
    statut_display = serializers.CharField(source='get_statut_display', read_only=True)

    class Meta:
        model = Reception
        fields = '__all__'
        read_only_fields = ['numero', 'date_creation']


class LigneReceptionCreateSerializer(serializers.Serializer):
    ligne_commande = serializers.IntegerField()
    quantite_recue = serializers.IntegerField(min_value=0)
    quantite_conforme = serializers.IntegerField(min_value=0, required=False)
    observations = serializers.CharField(required=False, allow_blank=True, default='')


class ReceptionCreateSerializer(serializers.Serializer):
    commande = serializers.IntegerField()
    type_reception = serializers.ChoiceField(choices=Reception.TypeReception.choices, default='TOTALE')
    observations = serializers.CharField(required=False, allow_blank=True, default='')
    lignes = LigneReceptionCreateSerializer(many=True)

    def validate_commande(self, value):
        try:
            commande = CommandeAchat.objects.get(id=value)
        except CommandeAchat.DoesNotExist:
            raise serializers.ValidationError("Commande introuvable.")
        if commande.statut not in (CommandeAchat.Statut.APPROUVEE, CommandeAchat.Statut.ENVOYEE, CommandeAchat.Statut.PARTIELLE):
            raise serializers.ValidationError("Une réception ne peut être enregistrée que pour une commande approuvée, envoyée ou partiellement reçue.")
        return value

    def validate_lignes(self, value):
        if not value:
            raise serializers.ValidationError("Au moins une ligne est requise.")
        return value

    def create(self, validated_data):
        lignes_data = validated_data.pop('lignes')
        commande = CommandeAchat.objects.get(id=validated_data.pop('commande'))

        reception = Reception.objects.create(
            commande=commande,
            receptionnaire=self.context['request'].user,
            date_reception=timezone.now(),
            type_reception=validated_data.get('type_reception', 'TOTALE'),
            observations=validated_data.get('observations', ''),
        )

        from apps.commandes.models import LigneCommande
        for ligne_data in lignes_data:
            lc = LigneCommande.objects.get(id=ligne_data['ligne_commande'])
            qte = ligne_data['quantite_recue']
            LigneReception.objects.create(
                reception=reception,
                ligne_commande=lc,
                quantite_recue=qte,
                quantite_conforme=ligne_data.get('quantite_conforme', qte),
                observations=ligne_data.get('observations', ''),
            )
            # Update cumulative received on commande line
            lc.quantite_recue = (lc.quantite_recue or 0) + qte
            lc.save(update_fields=['quantite_recue'])

        return reception
