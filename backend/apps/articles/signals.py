from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Article
from apps.stocks.models import AlerteStock
from apps.audit.models import Notification
from apps.accounts.models import Utilisateur, Role

@receiver(post_save, sender=Article)
def check_stock_alerte(sender, instance, **kwargs):
    if instance.stock_actuel <= instance.seuil_minimal:
        # Check if an active alert already exists for this article
        alerte_exists = AlerteStock.objects.filter(
            article=instance, 
            statut=AlerteStock.Statut.ACTIVE
        ).exists()
        
        if not alerte_exists:
            # Create a new alert
            AlerteStock.objects.create(
                article=instance,
                stock_au_declenchement=instance.stock_actuel,
                seuil=instance.seuil_minimal,
                statut=AlerteStock.Statut.ACTIVE
            )
            
            # Notify concerned users (e.g., ACHETEUR and MAGASINIER)
            roles_to_notify = [Role.RoleChoix.ACHETEUR, Role.RoleChoix.MAGASINIER]
            users_to_notify = Utilisateur.objects.filter(role__nom__in=roles_to_notify)
            
            for user in users_to_notify:
                Notification.objects.create(
                    destinataire=user,
                    type_notification=Notification.TypeNotification.ALERTE,
                    titre="Alerte Stock Critique",
                    message=f"Le stock de l'article {instance.reference} ({instance.designation}) "
                            f"est de {instance.stock_actuel}, ce qui est en dessous du seuil minimal ({instance.seuil_minimal})."
                )
    else:
        # If stock goes above threshold, we could automatically resolve the alert
        AlerteStock.objects.filter(
            article=instance, 
            statut=AlerteStock.Statut.ACTIVE
        ).update(statut=AlerteStock.Statut.TRAITEE)
