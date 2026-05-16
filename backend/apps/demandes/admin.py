from django.contrib import admin
from .models import DemandeAchat, LigneDemande


class LigneDemandeInline(admin.TabularInline):
    model = LigneDemande
    extra = 1


@admin.register(DemandeAchat)
class DemandeAchatAdmin(admin.ModelAdmin):
    list_display = ('numero', 'demandeur', 'priorite', 'statut', 'date_creation')
    list_filter = ('statut', 'priorite')
    search_fields = ('numero', 'justification')
    inlines = [LigneDemandeInline]
    readonly_fields = ('numero', 'date_creation', 'date_modification')
