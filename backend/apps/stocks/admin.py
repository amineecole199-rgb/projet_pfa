from django.contrib import admin
from .models import MouvementStock, AlerteStock


@admin.register(MouvementStock)
class MouvementStockAdmin(admin.ModelAdmin):
    list_display = ('article', 'type_mouvement', 'quantite', 'stock_avant', 'stock_apres', 'date')
    list_filter = ('type_mouvement',)
    search_fields = ('article__reference', 'reference')
    readonly_fields = ('date',)


@admin.register(AlerteStock)
class AlerteStockAdmin(admin.ModelAdmin):
    list_display = ('article', 'stock_au_declenchement', 'seuil', 'statut', 'date_creation')
    list_filter = ('statut',)
    search_fields = ('article__reference',)
