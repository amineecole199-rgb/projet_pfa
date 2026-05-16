from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Utilisateur, Role
from .serializers import (
    UtilisateurSerializer, UtilisateurCreateSerializer,
    RoleSerializer, ChangePasswordSerializer,
)


class RoleViewSet(viewsets.ModelViewSet):
    queryset = Role.objects.all()
    serializer_class = RoleSerializer


class UtilisateurViewSet(viewsets.ModelViewSet):
    queryset = Utilisateur.objects.select_related('role').all()
    filterset_fields = ['role', 'is_active']
    search_fields = ['username', 'email', 'first_name', 'last_name']

    def get_serializer_class(self):
        if self.action == 'create':
            return UtilisateurCreateSerializer
        return UtilisateurSerializer

    @action(detail=False, methods=['get'])
    def me(self, request):
        """Retourne le profil de l'utilisateur connecté."""
        serializer = UtilisateurSerializer(request.user)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def changer_mot_de_passe(self, request, pk=None):
        """Permet de changer le mot de passe."""
        user = self.get_object()
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        if not user.check_password(serializer.validated_data['old_password']):
            return Response(
                {'error': 'Ancien mot de passe incorrect.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(serializer.validated_data['new_password'])
        user.save()
        return Response({'message': 'Mot de passe modifié avec succès.'})

    @action(detail=True, methods=['post'])
    def activer(self, request, pk=None):
        """Active ou désactive un compte utilisateur."""
        user = self.get_object()
        user.is_active = not user.is_active
        user.save()
        etat = 'activé' if user.is_active else 'désactivé'
        return Response({'message': f'Compte {etat} avec succès.'})
