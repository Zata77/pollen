"""
Service Offre — Couche TRAITEMENT / LOGIQUE MÉTIER.

Responsabilités :
- Génération de l'ID unique POLLEN-AAAA-NNN
- Calcul automatique du prix au m²
- Création / modification / suppression / changement de statut d'une offre
"""

from datetime import datetime
from typing import Optional, List
from sqlalchemy.orm import Session

from models import Offre, ImageOffre, StatutOffre
from schemas.offer_schema import OffreCreate, OffreUpdate


# === Génération ID unique ===
def generer_id_unique(db: Session) -> str:
    """Génère un identifiant au format POLLEN-AAAA-NNN."""
    annee = datetime.utcnow().year
    prefixe = f"POLLEN-{annee}-"
    derniere = (
        db.query(Offre)
        .filter(Offre.reference_unique.like(f"{prefixe}%"))
        .order_by(Offre.id.desc())
        .first()
    )
    if derniere:
        try:
            num = int(derniere.reference_unique.split("-")[-1]) + 1
        except (ValueError, IndexError):
            num = 1
    else:
        num = 1
    return f"{prefixe}{num:03d}"


# === Calcul prix au m² ===
def calculer_prix_m2(prix: float, surface: float) -> float:
    if surface <= 0:
        return 0.0
    return round(prix / surface, 2)


# === CRUD ===
def creer_offre(db: Session, data: OffreCreate) -> Offre:
    offre = Offre(
        reference_unique=generer_id_unique(db),
        nom=data.nom,
        source=data.source,
        nom_contact=data.nom_contact,
        telephone_contact=data.telephone_contact,
        prix=data.prix,
        surface=data.surface,
        prix_m2=calculer_prix_m2(data.prix, data.surface),
        adresse=data.adresse,
        ville=data.ville,
        quartier=data.quartier,
        latitude=data.latitude,
        longitude=data.longitude,
        notes=data.notes,
        statut=StatutOffre.NOUVELLE,
        date_validite=data.date_validite,
    )
    db.add(offre)
    db.commit()
    db.refresh(offre)
    return offre


def modifier_offre(db: Session, offre_id: int, data: OffreUpdate) -> Optional[Offre]:
    offre = db.query(Offre).filter(Offre.id == offre_id).first()
    if not offre:
        return None
    valeurs = data.model_dump(exclude_unset=True)
    for cle, val in valeurs.items():
        setattr(offre, cle, val)
    # Recalcul du prix au m² si prix ou surface changent
    if "prix" in valeurs or "surface" in valeurs:
        offre.prix_m2 = calculer_prix_m2(offre.prix, offre.surface)
    db.commit()
    db.refresh(offre)
    return offre


def supprimer_offre(db: Session, offre_id: int) -> bool:
    offre = db.query(Offre).filter(Offre.id == offre_id).first()
    if not offre:
        return False
    db.delete(offre)
    db.commit()
    return True


def changer_statut(db: Session, offre_id: int, nouveau_statut: str) -> Optional[Offre]:
    offre = db.query(Offre).filter(Offre.id == offre_id).first()
    if not offre:
        return None
    offre.statut = nouveau_statut
    db.commit()
    db.refresh(offre)
    return offre


def lister_offres(db: Session) -> List[Offre]:
    return db.query(Offre).order_by(Offre.date_enregistrement.desc()).all()


def get_offre(db: Session, offre_id: int) -> Optional[Offre]:
    return db.query(Offre).filter(Offre.id == offre_id).first()
