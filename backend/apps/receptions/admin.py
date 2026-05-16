from django.contrib import admin
from .models import Reception, LigneReception


class LigneReceptionInline(admin.TabularInline):
    model = LigneReception
    extra = 1


@admin.register(Reception)
class ReceptionAdmin(admin.ModelAdmin):
    list_display = ('numero', 'commande', 'receptionnaire', 'type_reception', 'statut', 'date_reception')
    list_filter = ('statut', 'type_reception')
    search_fields = ('numero',)
    inlines = [LigneReceptionInline]
    readonly_fields = ('numero', 'date_creation')
