"""
Modèles Offre et ImageOffre — Couche BASE DE DONNÉES.

Énumérations conformes au diagramme de classes :
- SourceOffre : CLIENT_DIRECT, COURTIER
- StatutOffre : NOUVELLE, EN_VALIDATION, ACTIVE, FILTREE,
                 SELECTIONNEE, COMPAREE, VERDICT_RENDU, ARCHIVEE, SUPPRIMEE
"""

from sqlalchemy import (
    Column, Integer, String, Float, DateTime, ForeignKey, Text,
)
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


# --- Enumérations (constantes pour cohérence avec frontend) ---
class SourceOffre:
    CLIENT_DIRECT = "client_direct"
    COURTIER = "courtier"
    VALEURS = ("client_direct", "courtier")


class StatutOffre:
    NOUVELLE = "NOUVELLE"
    EN_VALIDATION = "EN_VALIDATION"
    ACTIVE = "ACTIVE"
    FILTREE = "FILTREE"
    SELECTIONNEE = "SELECTIONNEE"
    COMPAREE = "COMPAREE"
    VERDICT_RENDU = "VERDICT_RENDU"
    ARCHIVEE = "ARCHIVEE"
    SUPPRIMEE = "SUPPRIMEE"


class Offre(Base):
    __tablename__ = "offres"

    id = Column(Integer, primary_key=True, index=True)
    reference_unique = Column(String(30), unique=True, index=True, nullable=False)
    nom = Column(String(200), nullable=False)

    # Source (client_direct / courtier)
    source = Column(String(20), nullable=False, default=SourceOffre.CLIENT_DIRECT)

    nom_contact = Column(String(120))
    telephone_contact = Column(String(40))

    prix = Column(Float, nullable=False)
    surface = Column(Float, nullable=False)
    prix_m2 = Column(Float, nullable=False, default=0.0)

    adresse = Column(String(255))
    ville = Column(String(120))
    quartier = Column(String(120))
    latitude = Column(Float)
    longitude = Column(Float)

    notes = Column(Text)
    statut = Column(String(30), default=StatutOffre.NOUVELLE)

    date_enregistrement = Column(DateTime, default=datetime.utcnow)
    date_validite = Column(DateTime, nullable=True)

    # Relation
    images = relationship(
        "ImageOffre",
        back_populates="offre",
        cascade="all, delete-orphan",
    )


class ImageOffre(Base):
    __tablename__ = "images_offres"

    id = Column(Integer, primary_key=True, index=True)
    offre_id = Column(Integer, ForeignKey("offres.id", ondelete="CASCADE"))
    chemin_image = Column(String(400), nullable=False)
    date_upload = Column(DateTime, default=datetime.utcnow)

    offre = relationship("Offre", back_populates="images")
