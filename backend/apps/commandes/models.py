"""
App Commandes — Bons de commande et lignes de commande.
Workflow : Brouillon → Approuvée → Envoyée → Partiellement reçue → Reçue → Clôturée / Annulée
"""

from django.conf import settings
from django.db import models


class CommandeAchat(models.Model):
    """Bon de commande adressé à un fournisseur."""

    class Statut(models.TextChoices):
        BROUILLON = 'BROUILLON', 'Brouillon'
        APPROUVEE = 'APPROUVEE', 'Approuvée'
        ENVOYEE = 'ENVOYEE', 'Envoyée'
        PARTIELLE = 'PARTIELLE', 'Partiellement reçue'
        RECUE = 'RECUE', 'Reçue'
        CLOTUREE = 'CLOTUREE', 'Clôturée'
        ANNULEE = 'ANNULEE', 'Annulée'

    numero = models.CharField(max_length=30, unique=True, verbose_name='N° Commande')
    demande = models.ForeignKey(
        'demandes.DemandeAchat',
        on_delete=models.PROTECT,
        related_name='commandes',
        verbose_name='Demande d\'achat associée',
        null=True, blank=True,
    )
    fournisseur = models.ForeignKey(
        'fournisseurs.Fournisseur',
        on_delete=models.PROTECT,
        related_name='commandes',
    )
    acheteur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='commandes_emises',
        verbose_name='Acheteur',
    )
    date_creation = models.DateTimeField(auto_now_add=True)
    date_modification = models.DateTimeField(auto_now=True)
    date_envoi = models.DateTimeField(null=True, blank=True)
    date_livraison_prevue = models.DateField(null=True, blank=True, verbose_name='Livraison prévue')
    statut = models.CharField(
        max_length=15,
        choices=Statut.choices,
        default=Statut.BROUILLON,
    )
    observations = models.TextField(blank=True)

    class Meta:
        verbose_name = "Bon de commande"
        verbose_name_plural = "Bons de commande"
        ordering = ['-date_creation']

    def __str__(self):
        return f"{self.numero} — {self.fournisseur} ({self.get_statut_display()})"

    def save(self, *args, **kwargs):
        if not self.numero:
            last = CommandeAchat.objects.order_by('-id').first()
            next_id = (last.id + 1) if last else 1
            self.numero = f"BC-{next_id:05d}"
        super().save(*args, **kwargs)

    @property
    def montant_total(self):
        """Calcule le montant total du bon de commande."""
        return sum(l.montant_ligne for l in self.lignes.all())


class LigneCommande(models.Model):
    """Ligne d'un bon de commande."""

    commande = models.ForeignKey(
        CommandeAchat,
        on_delete=models.CASCADE,
        related_name='lignes',
    )
    article = models.ForeignKey(
        'articles.Article',
        on_delete=models.PROTECT,
        related_name='lignes_commande',
    )
    quantite = models.PositiveIntegerField(verbose_name='Quantité commandée')
    prix_unitaire = models.DecimalField(
        max_digits=12, decimal_places=2,
        verbose_name='Prix unitaire (MAD)',
    )
    quantite_recue = models.PositiveIntegerField(
        default=0,
        verbose_name='Quantité reçue cumulée',
    )

    class Meta:
        verbose_name = 'Ligne de commande'
        verbose_name_plural = 'Lignes de commande'
        unique_together = ['commande', 'article']

    def __str__(self):
        return f"{self.commande.numero} | {self.article.designation} x{self.quantite}"

    @property
    def montant_ligne(self):
        return self.quantite * self.prix_unitaire

    @property
    def reste_a_recevoir(self):
        return self.quantite - self.quantite_recue

    @property
    def est_complete(self):
        return self.quantite_recue >= self.quantite
