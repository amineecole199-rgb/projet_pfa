from django.contrib import admin
from .models import CommandeAchat, LigneCommande


class LigneCommandeInline(admin.TabularInline):
    model = LigneCommande
    extra = 1


@admin.register(CommandeAchat)
class CommandeAchatAdmin(admin.ModelAdmin):
    list_display = ('numero', 'fournisseur', 'acheteur', 'statut', 'date_creation', 'montant_total')
    list_filter = ('statut', 'fournisseur')
    search_fields = ('numero',)
    inlines = [LigneCommandeInline]
    readonly_fields = ('numero', 'date_creation', 'date_modification')
