from rest_framework import serializers
from .models import JournalAudit, Notification


class JournalAuditSerializer(serializers.ModelSerializer):
    utilisateur_nom = serializers.CharField(source='utilisateur.get_full_name', read_only=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)

    class Meta:
        model = JournalAudit
        fields = '__all__'
        read_only_fields = ['date']


class NotificationSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_type_notification_display', read_only=True)

    class Meta:
        model = Notification
        fields = '__all__'
        read_only_fields = ['date_creation']
