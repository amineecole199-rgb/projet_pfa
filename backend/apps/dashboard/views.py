"""
App Dashboard — Tableaux de bord et reporting.
Fournit des statistiques agrégées pour l'aide à la décision.
"""

from django.db.models import Count, Sum, F, Q
from rest_framework.views import APIView
from rest_framework.response import Response

from apps.demandes.models import DemandeAchat
from apps.commandes.models import CommandeAchat
from apps.articles.models import Article
from apps.fournisseurs.models import Fournisseur
from apps.stocks.models import AlerteStock


class DashboardView(APIView):
    """Vue principale du tableau de bord — statistiques globales."""

    def get(self, request):
        data = {
            # Compteurs généraux
            'demandes': {
                'total': DemandeAchat.objects.count(),
                'par_statut': dict(
                    DemandeAchat.objects.values_list('statut')
                    .annotate(count=Count('id'))
                    .values_list('statut', 'count')
                ),
            },
            'commandes': {
                'total': CommandeAchat.objects.count(),
                'par_statut': dict(
                    CommandeAchat.objects.values_list('statut')
                    .annotate(count=Count('id'))
                    .values_list('statut', 'count')
                ),
                'montant_total': CommandeAchat.objects.aggregate(
                    total=Sum(F('lignes__quantite') * F('lignes__prix_unitaire'))
                )['total'] or 0,
            },
            'articles': {
                'total': Article.objects.filter(actif=True).count(),
                'en_alerte': Article.objects.filter(
                    stock_actuel__lte=F('seuil_minimal'), actif=True
                ).count(),
            },
            'fournisseurs': {
                'total': Fournisseur.objects.filter(actif=True).count(),
            },
            'alertes_actives': AlerteStock.objects.filter(statut='ACTIVE').count(),

            # Top 5 articles les plus demandés
            'top_articles': list(
                Article.objects.annotate(
                    nb_demandes=Count('lignes_demande')
                ).order_by('-nb_demandes').values(
                    'reference', 'designation', 'nb_demandes'
                )[:5]
            ),

            # Dépenses par fournisseur (top 5)
            'depenses_par_fournisseur': list(
                Fournisseur.objects.annotate(
                    total_depenses=Sum(
                        F('commandes__lignes__quantite') * F('commandes__lignes__prix_unitaire')
                    )
                ).filter(total_depenses__gt=0).order_by('-total_depenses').values(
                    'raison_sociale', 'total_depenses'
                )[:5]
            ),
        }
        return Response(data)
