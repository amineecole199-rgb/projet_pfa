from django.contrib import admin
from .models import Categorie, Article


@admin.register(Categorie)
class CategorieAdmin(admin.ModelAdmin):
    list_display = ('nom', 'description', 'date_creation')
    search_fields = ('nom',)


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ('reference', 'designation', 'categorie', 'unite', 'stock_actuel', 'seuil_minimal', 'en_alerte', 'actif')
    list_filter = ('categorie', 'unite', 'actif')
    search_fields = ('reference', 'designation')
    filter_horizontal = ('fournisseurs',)
