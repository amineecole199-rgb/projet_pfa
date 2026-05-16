from django.conf import settings
from django.db import models

class Consultation(models.Model):
    """Consultation / Appel d'offres basé sur une demande validée."""
    
    class Statut(models.TextChoices):
        EN_COURS = 'EN_COURS', 'En cours'
        CLOTUREE = 'CLOTUREE', 'Clôturée'
        ANNULEE = 'ANNULEE', 'Annulée'

    numero = models.CharField(max_length=30, unique=True, verbose_name='N° Consultation')
    demande = models.ForeignKey(
        'demandes.DemandeAchat',
        on_delete=models.PROTECT,
        related_name='consultations'
    )
    acheteur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='consultations_gerees'
    )
    date_lancement = models.DateTimeField(auto_now_add=True)
    date_cloture_prevue = models.DateField(null=True, blank=True)
    statut = models.CharField(max_length=15, choices=Statut.choices, default=Statut.EN_COURS)
    observations = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Consultation'
        verbose_name_plural = 'Consultations'
        ordering = ['-date_lancement']

    def __str__(self):
        return f"{self.numero} (Demande: {self.demande.numero})"

    def save(self, *args, **kwargs):
        if not self.numero:
            last = Consultation.objects.order_by('-id').first()
            next_id = (last.id + 1) if last else 1
            self.numero = f"CNS-{next_id:05d}"
        super().save(*args, **kwargs)


class DevisFournisseur(models.Model):
    """Offre / Devis d'un fournisseur pour une consultation."""

    class Statut(models.TextChoices):
        EN_ATTENTE = 'EN_ATTENTE', 'En attente'
        RETENU = 'RETENU', 'Retenu'
        REJETE = 'REJETE', 'Rejeté'

    consultation = models.ForeignKey(Consultation, on_delete=models.CASCADE, related_name='devis')
    fournisseur = models.ForeignKey('fournisseurs.Fournisseur', on_delete=models.PROTECT, related_name='devis_soumis')
    date_reception = models.DateTimeField(auto_now_add=True)
    montant_total = models.DecimalField(max_digits=12, decimal_places=2, verbose_name='Montant total proposé (MAD)')
    delai_livraison_jours = models.PositiveIntegerField(null=True, blank=True, verbose_name='Délai de livraison (jours)')
    statut = models.CharField(max_length=15, choices=Statut.choices, default=Statut.EN_ATTENTE)
    observations = models.TextField(blank=True, verbose_name='Conditions ou remarques')

    class Meta:
        verbose_name = 'Devis Fournisseur'
        verbose_name_plural = 'Devis Fournisseurs'
        unique_together = ['consultation', 'fournisseur']
        ordering = ['montant_total']

    def __str__(self):
        return f"Devis {self.fournisseur} pour {self.consultation.numero}"
