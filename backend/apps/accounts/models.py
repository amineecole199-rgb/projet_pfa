"""
App Accounts — Gestion des utilisateurs et des rôles.
Entités : Utilisateur, Role
"""

from django.contrib.auth.models import AbstractUser
from django.db import models


class Role(models.Model):
    """Rôles du système : Administrateur, Demandeur, Validateur, Acheteur, Magasinier, Direction."""

    class RoleChoix(models.TextChoices):
        ADMINISTRATEUR = 'ADMIN', 'Administrateur'
        DEMANDEUR = 'DEMANDEUR', 'Demandeur'
        VALIDATEUR = 'VALIDATEUR', 'Validateur'
        ACHETEUR = 'ACHETEUR', 'Acheteur'
        MAGASINIER = 'MAGASINIER', 'Responsable stock / Magasinier'
        DIRECTION = 'DIRECTION', 'Direction / Responsable métier'

    nom = models.CharField(
        max_length=20,
        choices=RoleChoix.choices,
        unique=True,
    )
    description = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Rôle'
        verbose_name_plural = 'Rôles'

    def __str__(self):
        return self.get_nom_display()


class Utilisateur(AbstractUser):
    """Utilisateur étendu du système, lié à un rôle."""

    role = models.ForeignKey(
        Role,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='utilisateurs',
        verbose_name='Rôle',
    )
    telephone = models.CharField(max_length=20, blank=True)
    service = models.CharField(max_length=100, blank=True, verbose_name='Service / Département')
    date_creation = models.DateTimeField(auto_now_add=True)
    date_modification = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Utilisateur'
        verbose_name_plural = 'Utilisateurs'
        ordering = ['-date_creation']

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.role or 'Sans rôle'})"
