from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver
from .models import Reception
from apps.stocks.models import MouvementStock

@receiver(pre_save, sender=Reception)
def reception_pre_save(sender, instance, **kwargs):
    instance._was_validee = False
    if instance.id:
        old_instance = Reception.objects.get(id=instance.id)
        if old_instance.statut != Reception.Statut.VALIDEE and instance.statut == Reception.Statut.VALIDEE:
            instance._was_validee = True

@receiver(post_save, sender=Reception)
def reception_post_save(sender, instance, created, **kwargs):
    if getattr(instance, '_was_validee', False):
        # Update stock for each line
        for ligne in instance.lignes.all():
            article = ligne.ligne_commande.article
            quantite = ligne.quantite_conforme if ligne.quantite_conforme is not None else ligne.quantite_recue
            if quantite > 0:
                stock_avant = article.stock_actuel
                article.stock_actuel += quantite
                article.save(update_fields=['stock_actuel'])
                
                MouvementStock.objects.create(
                    article=article,
                    type_mouvement=MouvementStock.TypeMouvement.ENTREE,
                    quantite=quantite,
                    stock_avant=stock_avant,
                    stock_apres=article.stock_actuel,
                    reference=instance.numero,
                    motif=f"Réception de commande {instance.commande.numero}"
                )
