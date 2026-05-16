"""
App Stocks — Mouvements de stock et alertes de réapprovisionnement.
Règle : le stock n'est mis à jour qu'après validation de la réception.
"""

from django.db import models


class MouvementStock(models.Model):
    """Mouvement de stock (entrée ou sortie) lié à un article."""

    class TypeMouvement(models.TextChoices):
        ENTREE = 'ENTREE', 'Entrée'
        SORTIE = 'SORTIE', 'Sortie'
        AJUSTEMENT = 'AJUSTEMENT', 'Ajustement'

    article = models.ForeignKey(
        'articles.Article',
        on_delete=models.PROTECT,
        related_name='mouvements',
    )
    type_mouvement = models.CharField(
        max_length=12,
        choices=TypeMouvement.choices,
    )
    quantite = models.IntegerField(verbose_name='Quantité')
    stock_avant = models.PositiveIntegerField(verbose_name='Stock avant mouvement')
    stock_apres = models.PositiveIntegerField(verbose_name='Stock après mouvement')
    reference = models.CharField(
        max_length=50, blank=True,
        verbose_name='Référence (N° réception, etc.)',
    )
    motif = models.TextField(blank=True)
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Mouvement de stock'
        verbose_name_plural = 'Mouvements de stock'
        ordering = ['-date']

    def __str__(self):
        signe = '+' if self.type_mouvement == self.TypeMouvement.ENTREE else '-'
        return f"{self.article.reference} {signe}{self.quantite} ({self.date:%d/%m/%Y})"


class AlerteStock(models.Model):
    """Alerte déclenchée quand le stock atteint le seuil minimal."""

    class Statut(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Active'
        TRAITEE = 'TRAITEE', 'Traitée'
        IGNOREE = 'IGNOREE', 'Ignorée'

    article = models.ForeignKey(
        'articles.Article',
        on_delete=models.CASCADE,
        related_name='alertes',
    )
    stock_au_declenchement = models.PositiveIntegerField()
    seuil = models.PositiveIntegerField()
    statut = models.CharField(
        max_length=10,
        choices=Statut.choices,
        default=Statut.ACTIVE,
    )
    date_creation = models.DateTimeField(auto_now_add=True)
    date_traitement = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = 'Alerte de stock'
        verbose_name_plural = 'Alertes de stock'
        ordering = ['-date_creation']

    def __str__(self):
        return f"⚠ {self.article.reference} — stock: {self.stock_au_declenchement} (seuil: {self.seuil})"
