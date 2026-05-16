Django + Django REST Framework (backend) et React (frontend) avec PostgreSQL.



✅ Structure Backend Complète — Django + DRF
🔧 Setup
Virtual environment créé dans venv/
Django 6 + DRF avec JWT, CORS, filtrage, pagination
django check : ✅ 0 erreur
makemigrations : ✅ 8 migrations générées (14 modèles)
📦 9 Apps Django créées
App	Modèles	API Endpoints
accounts	Utilisateur, Role	CRUD + profil + mot de passe + activation
fournisseurs	Fournisseur	CRUD + recherche + filtres
articles	Catégorie, Article	CRUD + articles en alerte
demandes	DemandeAchat, LigneDemande	CRUD + soumettre/valider/rejeter
commandes	CommandeAchat, LigneCommande	CRUD + montant total
receptions	Réception, LigneRéception	CRUD + écarts
stocks	MouvementStock, AlerteStock	Mouvements (lecture seule) + alertes
dashboard	—	Stats agrégées, top articles, dépenses
audit	JournalAudit, Notification	Audit (lecture seule) + notifications
🚀 Prochaines étapes
Installer PostgreSQL et créer la base gestion_achats(fait)
Appliquer les migrations (python manage.py migrate) (fait)
Créer le superuser (python manage.py createsuperuser) (fait)
Démarrer le frontend React (fait)


✅ Fonctionnalités déjà implémentées côté frontend :
🔐 Auth JWT avec refresh automatique des tokens
📊 Dashboard avec 6 KPI cards, pie charts et bar charts (Recharts)
🎨 Dark theme premium avec animations, glassmorphism, gradients
📱 Responsive (sidebar collapse sur mobile)
🔔 Toast notifications via react-hot-toast
🔍 Recherche & filtres sur toutes les pages




db infos : user: bigboss mdp :05152004 : base de donne : gestion_achats 
users_infos: setup_users.py

commandes pour lancer :
cd frontend && npm run dev -- --host 0.0.0.0 --port 5173
source venv/bin/activate && cd backend && python manage.py runserver 0.0.0.0:8000
