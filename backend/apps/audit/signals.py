from django.db.models.signals import post_save
from django.dispatch import receiver
from apps.demandes.models import DemandeAchat
from apps.commandes.models import CommandeAchat
from apps.receptions.models import Reception
from .models import JournalAudit

@receiver(post_save, sender=DemandeAchat)
def audit_demande(sender, instance, created, **kwargs):
    if created:
        JournalAudit.objects.create(
            utilisateur=instance.demandeur,
            action=JournalAudit.ActionType.CREATION,
            entite='DemandeAchat',
            entite_id=instance.id,
            details=f"Création de la demande d'achat {instance.numero}"
        )
    else:
        if instance.statut == DemandeAchat.Statut.VALIDEE:
            JournalAudit.objects.create(
                utilisateur=instance.valideur,
                action=JournalAudit.ActionType.VALIDATION,
                entite='DemandeAchat',
                entite_id=instance.id,
                details=f"Validation de la demande {instance.numero}"
            )
        elif instance.statut == DemandeAchat.Statut.REJETEE:
            JournalAudit.objects.create(
                utilisateur=instance.valideur,
                action=JournalAudit.ActionType.REJET,
                entite='DemandeAchat',
                entite_id=instance.id,
                details=f"Rejet de la demande {instance.numero}"
            )

@receiver(post_save, sender=CommandeAchat)
def audit_commande(sender, instance, created, **kwargs):
    if created:
        JournalAudit.objects.create(
            utilisateur=instance.acheteur,
            action=JournalAudit.ActionType.CREATION,
            entite='CommandeAchat',
            entite_id=instance.id,
            details=f"Création de la commande {instance.numero}"
        )

@receiver(post_save, sender=Reception)
def audit_reception(sender, instance, created, **kwargs):
    if created:
        JournalAudit.objects.create(
            utilisateur=instance.receptionnaire,
            action=JournalAudit.ActionType.CREATION,
            entite='Reception',
            entite_id=instance.id,
            details=f"Saisie de la réception {instance.numero}"
        )
    elif instance.statut == Reception.Statut.VALIDEE:
        JournalAudit.objects.create(
            utilisateur=instance.receptionnaire,
            action=JournalAudit.ActionType.VALIDATION,
            entite='Reception',
            entite_id=instance.id,
            details=f"Validation de la réception {instance.numero}"
        )
