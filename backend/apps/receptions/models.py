"""
App Réceptions — Réceptions (totales ou partielles) et lignes de réception.
Règle : une réception ne peut être enregistrée que pour une commande approuvée ou envoyée.
"""

from django.conf import settings
from django.db import models


class Reception(models.Model):
    """Réception de marchandises liée à un bon de commande."""

    class TypeReception(models.TextChoices):
        TOTALE = 'TOTALE', 'Totale'
        PARTIELLE = 'PARTIELLE', 'Partielle'

    class Statut(models.TextChoices):
        EN_COURS = 'EN_COURS', 'En cours de saisie'
        VALIDEE = 'VALIDEE', 'Validée'
        ANNULEE = 'ANNULEE', 'Annulée'

    numero = models.CharField(max_length=30, unique=True, verbose_name='N° Réception')
    commande = models.ForeignKey(
        'commandes.CommandeAchat',
        on_delete=models.PROTECT,
        related_name='receptions',
    )
    receptionnaire = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='receptions_effectuees',
        verbose_name='Réceptionné par',
    )
    date_reception = models.DateTimeField(verbose_name='Date de réception')
    type_reception = models.CharField(
        max_length=10,
        choices=TypeReception.choices,
        default=TypeReception.TOTALE,
    )
    statut = models.CharField(
        max_length=10,
        choices=Statut.choices,
        default=Statut.EN_COURS,
    )
    observations = models.TextField(blank=True)
    date_creation = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Réception'
        verbose_name_plural = 'Réceptions'
        ordering = ['-date_reception']

    def __str__(self):
        return f"{self.numero} — {self.commande.numero}"

    def save(self, *args, **kwargs):
        if not self.numero:
            last = Reception.objects.order_by('-id').first()
            next_id = (last.id + 1) if last else 1
            self.numero = f"REC-{next_id:05d}"
        super().save(*args, **kwargs)


class LigneReception(models.Model):
    """Ligne de réception : quantité effectivement reçue pour une ligne de commande."""

    reception = models.ForeignKey(
        Reception,
        on_delete=models.CASCADE,
        related_name='lignes',
    )
    ligne_commande = models.ForeignKey(
        'commandes.LigneCommande',
        on_delete=models.PROTECT,
        related_name='lignes_reception',
    )
    quantite_recue = models.PositiveIntegerField(verbose_name='Quantité reçue')
    quantite_conforme = models.PositiveIntegerField(
        null=True, blank=True,
        verbose_name='Quantité conforme',
    )
    observations = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Ligne de réception'
        verbose_name_plural = 'Lignes de réception'

    def __str__(self):
        return f"{self.reception.numero} | {self.ligne_commande.article.designation} reçu: {self.quantite_recue}"

    @property
    def ecart(self):
        """Écart entre quantité attendue (reste) et quantité effectivement reçue."""
        return self.quantite_recue - self.ligne_commande.reste_a_recevoir
