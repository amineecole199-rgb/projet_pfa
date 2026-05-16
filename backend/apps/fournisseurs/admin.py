from django.contrib import admin
from .models import Fournisseur


@admin.register(Fournisseur)
class FournisseurAdmin(admin.ModelAdmin):
    list_display = ('raison_sociale', 'contact', 'telephone', 'email', 'ville', 'actif')
    list_filter = ('actif', 'ville')
    search_fields = ('raison_sociale', 'contact', 'email')
