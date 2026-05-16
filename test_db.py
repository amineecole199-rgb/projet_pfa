import psycopg2
import sys

try:
    print("Tentative de connexion à la base de données...")
    conn = psycopg2.connect(
        dbname="gestion_achats",
        user="bigboss",
        password="05152004",
        host="localhost",
        port="5432"
    )
    print("Connexion réussie à la base de données PostgreSQL !")
    
    # Exécuter une simple requête pour vérifier que tout fonctionne
    cur = conn.cursor()
    cur.execute('SELECT version()')
    db_version = cur.fetchone()
    print(f"Version de PostgreSQL : {db_version[0]}")
    
    cur.close()
    conn.close()
    print("Connexion fermée.")
except psycopg2.Error as e:
    print(f"Erreur lors de la connexion à la base de données : {e}")
    sys.exit(1)
except Exception as e:
    print(f"Une erreur inattendue est survenue : {e}")
    sys.exit(1)
