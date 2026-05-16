"""
App Articles — Gestion des articles, catégories et unités.
"""

from django.db import models


class Categorie(models.Model):
    """Catégorie d'articles (ex : Fournitures bureau, Informatique, etc.)."""

    nom = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    date_creation = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Catégorie'
        verbose_name_plural = 'Catégories'
        ordering = ['nom']

    def __str__(self):
        return self.nom


class Article(models.Model):
    """Article référencé dans le système avec gestion du stock et seuil d'alerte."""

    class UniteChoix(models.TextChoices):
        PIECE = 'PCE', 'Pièce'
        KILOGRAMME = 'KG', 'Kilogramme'
        LITRE = 'L', 'Litre'
        METRE = 'M', 'Mètre'
        BOITE = 'BTE', 'Boîte'
        CARTON = 'CTN', 'Carton'
        LOT = 'LOT', 'Lot'
        UNITE = 'U', 'Unité'

    reference = models.CharField(max_length=50, unique=True, verbose_name='Référence')
    designation = models.CharField(max_length=255, verbose_name='Désignation')
    description = models.TextField(blank=True)
    unite = models.CharField(
        max_length=5,
        choices=UniteChoix.choices,
        default=UniteChoix.UNITE,
        verbose_name='Unité de mesure',
    )
    categorie = models.ForeignKey(
        Categorie,
        on_delete=models.PROTECT,
        related_name='articles',
        verbose_name='Catégorie',
    )
    seuil_minimal = models.PositiveIntegerField(
        default=10,
        verbose_name='Seuil minimal (alerte)',
    )
    stock_actuel = models.PositiveIntegerField(
        default=0,
        verbose_name='Stock actuel',
    )
    prix_unitaire_estime = models.DecimalField(
        max_digits=12, decimal_places=2,
        null=True, blank=True,
        verbose_name='Prix unitaire estimé (MAD)',
    )
    fournisseurs = models.ManyToManyField(
        'fournisseurs.Fournisseur',
        blank=True,
        related_name='articles',
        verbose_name='Fournisseurs associés',
    )
    actif = models.BooleanField(default=True)
    date_creation = models.DateTimeField(auto_now_add=True)
    date_modification = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Article'
        verbose_name_plural = 'Articles'
        ordering = ['reference']

    def __str__(self):
        return f"{self.reference} — {self.designation}"

    @property
    def en_alerte(self):
        """True si le stock actuel est ≤ au seuil minimal."""
        return self.stock_actuel <= self.seuil_minimal
