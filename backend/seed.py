"""
Script de seed - donnees de test.
"""

from datetime import datetime, timedelta
import random

from database import SessionLocal, init_db
from models import Utilisateur, Offre, SourceOffre, StatutOffre
from services.auth_service import hasher_mot_de_passe
from services.offer_service import generer_id_unique, calculer_prix_m2


def seed_utilisateurs(db):
    if db.query(Utilisateur).count() > 0:
        print("Utilisateurs deja presents.")
        return

    administrateurs = [
        {
            "nom_complet": "Mehdi Benjelloun",
            "login": "admin",
            "email": "admin@jardins-orangers.ma",
            "mot_de_passe": "admin123",
        },
        {
            "nom_complet": "Sara El Idrissi",
            "login": "sara",
            "email": "sara@jardins-orangers.ma",
            "mot_de_passe": "sara123",
        },
    ]
    for admin in administrateurs:
        db.add(
            Utilisateur(
                nom_complet=admin["nom_complet"],
                login=admin["login"],
                email=admin["email"],
                mot_de_passe_hash=hasher_mot_de_passe(admin["mot_de_passe"]),
                role="administrateur",
                est_actif=True,
            )
        )
    db.commit()
    print(f"{len(administrateurs)} administrateurs crees.")


def seed_offres(db):
    if db.query(Offre).count() > 0:
        print("Offres deja presentes.")
        return

    offres_data = [
        ("Terrain Targa 1200m2", "courtier", "Hassan Amrani", "+212661234567",
         3_600_000, 1200, "Av. Mohammed VI", "Marrakech", "Targa", 31.6504, -7.9870, "Bien oriente, vue degagee"),
        ("Terrain residentiel Targa", "client_direct", "Famille Tazi", "+212662345678",
         2_800_000, 950, "Rue des Orangers", "Marrakech", "Targa", 31.6510, -7.9890, "Titre, viabilise"),
        ("Lot Hivernage premium", "courtier", "Karim Bennani", "+212663456789",
         8_500_000, 1500, "Bd. Mohammed VI", "Marrakech", "Hivernage", 31.6300, -8.0150, "Zone de prestige"),
        ("Villa Hivernage a demolir", "client_direct", "M. Lahlou", "+212664567890",
         6_200_000, 1100, "Rue Hivernage", "Marrakech", "Hivernage", 31.6320, -8.0140, "Bonne affaire potentielle"),
        ("Grand terrain Palmeraie", "client_direct", "Famille Chraibi", "+212665678901",
         4_500_000, 2500, "Route de Fes", "Marrakech", "Palmeraie", 31.6700, -8.0030, "Ideal projet villa"),
        ("Terrain Palmeraie Sud", "courtier", "Nadia Fassi", "+212666789012",
         3_800_000, 1800, "Palmeraie Sud", "Marrakech", "Palmeraie", 31.6680, -8.0050, "Eau et electricite"),
        ("Lot Anfa Superieur", "courtier", "Youssef Alami", "+212667890123",
         12_000_000, 800, "Bd. d'Anfa", "Casablanca", "Anfa", 33.5950, -7.6500, "Hyper-centre"),
        ("Terrain Casa-Anfa", "client_direct", "Mme Berrada", "+212668901234",
         9_800_000, 700, "Rue d'Anfa", "Casablanca", "Anfa", 33.5945, -7.6520, "Permis pret"),
        ("Terrain Bourgogne Casa", "client_direct", "Famille Naciri", "+212669012345",
         5_500_000, 600, "Rue Bourgogne", "Casablanca", "Bourgogne", 33.5800, -7.6300, "Quartier calme"),
        ("Villa Souissi a raser", "courtier", "Adil Cherkaoui", "+212660123456",
         7_500_000, 1000, "Av. Imam Malik", "Rabat", "Souissi", 33.9716, -6.8498, "Quartier diplomatique"),
        ("Terrain Souissi premium", "client_direct", "M. Sefrioui", "+212661112233",
         9_000_000, 1300, "Rue Souissi", "Rabat", "Souissi", 33.9720, -6.8480, "Vue jardin"),
        ("Terrain vue mer Malabata", "courtier", "Said Tazi", "+212662223344",
         4_200_000, 1500, "Corniche Malabata", "Tanger", "Malabata", 35.7800, -5.7800, "Vue mer exceptionnelle"),
    ]

    for donnees in offres_data:
        nom, source, contact, tel, prix, surface, adresse, ville, quartier, lat, lng, notes = donnees
        date_creation = datetime.utcnow() - timedelta(days=random.randint(0, 60))
        date_validite = datetime.utcnow() + timedelta(days=random.randint(20, 90))
        offre = Offre(
            reference_unique=generer_id_unique(db),
            nom=nom,
            source=source,
            nom_contact=contact,
            telephone_contact=tel,
            prix=prix,
            surface=surface,
            prix_m2=calculer_prix_m2(prix, surface),
            adresse=adresse,
            ville=ville,
            quartier=quartier,
            latitude=lat,
            longitude=lng,
            notes=notes,
            statut=StatutOffre.ACTIVE,
            date_enregistrement=date_creation,
            date_validite=date_validite,
        )
        db.add(offre)
        db.commit()

    print(f"{len(offres_data)} offres creees.")


def main():
    init_db()
    db = SessionLocal()
    try:
        seed_utilisateurs(db)
        seed_offres(db)
        print("Base initialisee avec succes.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
