"""
App Demandes — Demandes d'achat et lignes de demande.
Workflow : Brouillon → Soumise → Validée / Rejetée → Convertie en commande
"""

from django.conf import settings
from django.db import models


class DemandeAchat(models.Model):
    """Demande d'achat émise par un Demandeur."""

    class Statut(models.TextChoices):
        BROUILLON = 'BROUILLON', 'Brouillon'
        SOUMISE = 'SOUMISE', 'Soumise'
        VALIDEE = 'VALIDEE', 'Validée'
        REJETEE = 'REJETEE', 'Rejetée'
        CONVERTIE = 'CONVERTIE', 'Convertie en commande'

    class Priorite(models.TextChoices):
        BASSE = 'BASSE', 'Basse'
        NORMALE = 'NORMALE', 'Normale'
        HAUTE = 'HAUTE', 'Haute'
        URGENTE = 'URGENTE', 'Urgente'

    numero = models.CharField(max_length=30, unique=True, verbose_name='N° Demande')
    demandeur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='demandes_achat',
        verbose_name='Demandeur',
    )
    date_creation = models.DateTimeField(auto_now_add=True)
    date_modification = models.DateTimeField(auto_now=True)
    justification = models.TextField(verbose_name='Justification du besoin')
    priorite = models.CharField(
        max_length=10,
        choices=Priorite.choices,
        default=Priorite.NORMALE,
        verbose_name='Priorité',
    )
    statut = models.CharField(
        max_length=15,
        choices=Statut.choices,
        default=Statut.BROUILLON,
    )
    date_validation = models.DateTimeField(null=True, blank=True)
    valideur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='demandes_validees',
        verbose_name='Validé par',
    )
    commentaire_validation = models.TextField(blank=True, verbose_name='Commentaire de validation')

    class Meta:
        verbose_name = "Demande d'achat"
        verbose_name_plural = "Demandes d'achat"
        ordering = ['-date_creation']

    def __str__(self):
        return f"{self.numero} — {self.get_statut_display()}"

    def save(self, *args, **kwargs):
        """Auto-génère le numéro de demande si absent."""
        if not self.numero:
            last = DemandeAchat.objects.order_by('-id').first()
            next_id = (last.id + 1) if last else 1
            self.numero = f"DA-{next_id:05d}"
        super().save(*args, **kwargs)


class LigneDemande(models.Model):
    """Ligne d'une demande d'achat (un article demandé)."""

    demande = models.ForeignKey(
        DemandeAchat,
        on_delete=models.CASCADE,
        related_name='lignes',
    )
    article = models.ForeignKey(
        'articles.Article',
        on_delete=models.PROTECT,
        related_name='lignes_demande',
    )
    quantite = models.PositiveIntegerField(verbose_name='Quantité demandée')
    observations = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Ligne de demande'
        verbose_name_plural = 'Lignes de demande'
        unique_together = ['demande', 'article']

    def __str__(self):
        return f"{self.demande.numero} | {self.article.designation} x{self.quantite}"
