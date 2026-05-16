from apps.articles.models import Categorie

categories = [
    ("Informatique", "Matériel et accessoires informatiques"),
    ("Fournitures de bureau", "Papeterie et petit matériel"),
    ("Mobilier", "Bureaux, chaises, armoires"),
    ("Entretien", "Produits de nettoyage et hygiène"),
    ("Services", "Prestations de services externes")
]

for nom, desc in categories:
    Categorie.objects.get_or_create(nom=nom, defaults={'description': desc})

print("✅ Catégories par défaut créées avec succès.")
