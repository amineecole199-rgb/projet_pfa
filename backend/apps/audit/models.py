"""
App Audit — Journal d'audit et système de notifications.
Règle : chaque action sensible doit être historisée dans un journal d'audit.
"""

from django.conf import settings
from django.db import models


class JournalAudit(models.Model):
    """Trace d'audit pour chaque opération sensible dans le système."""

    class ActionType(models.TextChoices):
        CREATION = 'CREATION', 'Création'
        MODIFICATION = 'MODIFICATION', 'Modification'
        SUPPRESSION = 'SUPPRESSION', 'Suppression'
        VALIDATION = 'VALIDATION', 'Validation'
        REJET = 'REJET', 'Rejet'
        CONNEXION = 'CONNEXION', 'Connexion'
        DECONNEXION = 'DECONNEXION', 'Déconnexion'

    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='journal_audit',
    )
    action = models.CharField(max_length=15, choices=ActionType.choices)
    entite = models.CharField(max_length=100, verbose_name='Entité concernée')
    entite_id = models.PositiveIntegerField(null=True, blank=True, verbose_name='ID de l\'entité')
    details = models.TextField(blank=True, verbose_name='Détails de l\'action')
    adresse_ip = models.GenericIPAddressField(null=True, blank=True)
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Entrée d'audit"
        verbose_name_plural = "Journal d'audit"
        ordering = ['-date']

    def __str__(self):
        return f"[{self.date:%d/%m/%Y %H:%M}] {self.utilisateur} — {self.get_action_display()} {self.entite}"


class Notification(models.Model):
    """Notification envoyée à un utilisateur."""

    class TypeNotification(models.TextChoices):
        INFO = 'INFO', 'Information'
        VALIDATION = 'VALIDATION', 'Demande de validation'
        ALERTE = 'ALERTE', 'Alerte'
        REJET = 'REJET', 'Rejet'
        SYSTEME = 'SYSTEME', 'Système'

    destinataire = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
    )
    type_notification = models.CharField(
        max_length=12,
        choices=TypeNotification.choices,
        default=TypeNotification.INFO,
    )
    titre = models.CharField(max_length=255)
    message = models.TextField()
    lue = models.BooleanField(default=False)
    lien = models.CharField(max_length=500, blank=True, verbose_name='Lien associé')
    date_creation = models.DateTimeField(auto_now_add=True)
    date_lecture = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'
        ordering = ['-date_creation']

    def __str__(self):
        status = '📩' if not self.lue else '✅'
        return f"{status} {self.titre} → {self.destinataire}"
