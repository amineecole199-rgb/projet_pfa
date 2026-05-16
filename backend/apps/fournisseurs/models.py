"""
App Fournisseurs — Gestion du référentiel fournisseurs.
"""

from django.db import models


class Fournisseur(models.Model):
    """Fournisseur référencé dans le système."""

    raison_sociale = models.CharField(max_length=255, verbose_name='Raison sociale')
    contact = models.CharField(max_length=255, blank=True, verbose_name='Personne de contact')
    telephone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    adresse = models.TextField(blank=True)
    ville = models.CharField(max_length=100, blank=True)
    specialites = models.TextField(blank=True, verbose_name='Spécialités')
    delai_moyen = models.PositiveIntegerField(
        null=True, blank=True,
        verbose_name='Délai moyen de livraison (jours)',
    )
    observations = models.TextField(blank=True)
    actif = models.BooleanField(default=True, verbose_name='Actif')
    date_creation = models.DateTimeField(auto_now_add=True)
    date_modification = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Fournisseur'
        verbose_name_plural = 'Fournisseurs'
        ordering = ['raison_sociale']

    def __str__(self):
        return self.raison_sociale
