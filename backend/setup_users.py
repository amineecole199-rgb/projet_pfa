from apps.accounts.models import Role, Utilisateur

roles_data = [
    ('ADMIN', 'Administrateur', 'Gestionnaire système'),
    ('DEMANDEUR', 'Demandeur', 'Utilisateur qui exprime les besoins'),
    ('VALIDATEUR', 'Validateur', 'Manager qui valide les demandes'),
    ('ACHETEUR', 'Acheteur', 'Personne en charge des achats et commandes'),
    ('MAGASINIER', 'Responsable stock / Magasinier', 'Personne qui réceptionne la marchandise'),
    ('DIRECTION', 'Direction / Responsable métier', 'Personne qui consulte les stats')
]

# Create Roles
for codename, nom, desc in roles_data:
    Role.objects.get_or_create(nom=codename, defaults={'description': desc})

# Create Users
users_data = [
    ('demandeur1', 'DEMANDEUR', 'Jean', 'Dupont', 'jean.dupont@entreprise.com', 'Service Informatique'),
    ('validateur1', 'VALIDATEUR', 'Marie', 'Curie', 'marie.curie@entreprise.com', 'Direction Générale'),
    ('acheteur1', 'ACHETEUR', 'Paul', 'Martin', 'paul.martin@entreprise.com', 'Service Achats'),
    ('magasinier1', 'MAGASINIER', 'Luc', 'Besson', 'luc.besson@entreprise.com', 'Entrepôt Central'),
    ('directeur1', 'DIRECTION', 'Sophie', 'Marceau', 'sophie.marceau@entreprise.com', 'Direction Générale'),
]

created_users = []
for username, role_code, first_name, last_name, email, service in users_data:
    role = Role.objects.get(nom=role_code)
    if not Utilisateur.objects.filter(username=username).exists():
        u = Utilisateur.objects.create_user(
            username=username,
            password='password123',
            email=email,
            first_name=first_name,
            last_name=last_name,
            role=role,
            service=service,
            is_staff=(role_code in ['ADMIN', 'DIRECTION'])
        )
        created_users.append(username)

print("✅ Rôles vérifiés et créés si inexistants.")
if created_users:
    print(f"✅ Utilisateurs créés avec succès : {', '.join(created_users)}")
else:
    print("ℹ️ Les utilisateurs d'exemple existent déjà.")
