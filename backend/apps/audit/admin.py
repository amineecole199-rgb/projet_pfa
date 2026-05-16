from django.contrib import admin
from .models import JournalAudit, Notification


@admin.register(JournalAudit)
class JournalAuditAdmin(admin.ModelAdmin):
    list_display = ('date', 'utilisateur', 'action', 'entite', 'entite_id')
    list_filter = ('action', 'entite')
    search_fields = ('utilisateur__username', 'details', 'entite')
    readonly_fields = ('date',)


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('titre', 'destinataire', 'type_notification', 'lue', 'date_creation')
    list_filter = ('type_notification', 'lue')
    search_fields = ('titre', 'message', 'destinataire__username')
