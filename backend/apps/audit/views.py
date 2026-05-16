from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import JournalAudit, Notification
from .serializers import JournalAuditSerializer, NotificationSerializer


class JournalAuditViewSet(viewsets.ReadOnlyModelViewSet):
    """Journal d'audit en lecture seule."""
    queryset = JournalAudit.objects.select_related('utilisateur').all()
    serializer_class = JournalAuditSerializer
    filterset_fields = ['action', 'entite', 'utilisateur']
    search_fields = ['details', 'entite']


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    filterset_fields = ['lue', 'type_notification']

    def get_queryset(self):
        """Chaque utilisateur ne voit que ses propres notifications."""
        return Notification.objects.filter(destinataire=self.request.user)

    @action(detail=True, methods=['post'])
    def marquer_lue(self, request, pk=None):
        """Marque une notification comme lue."""
        notification = self.get_object()
        notification.lue = True
        notification.date_lecture = timezone.now()
        notification.save()
        return Response(NotificationSerializer(notification).data)

    @action(detail=False, methods=['post'])
    def marquer_toutes_lues(self, request):
        """Marque toutes les notifications non lues comme lues."""
        count = Notification.objects.filter(
            destinataire=request.user, lue=False
        ).update(lue=True, date_lecture=timezone.now())
        return Response({'message': f'{count} notification(s) marquée(s) comme lue(s).'})

    @action(detail=False, methods=['get'])
    def non_lues(self, request):
        """Retourne le nombre de notifications non lues."""
        count = Notification.objects.filter(destinataire=request.user, lue=False).count()
        return Response({'count': count})
