"""
Modèles Comparaison et ResultatComparaison — Couche BASE DE DONNÉES.

Stocke :
- la comparaison initiée par un administrateur
- les résultats détaillés (IPM, ICP, IPG, IFS, IOG, score) pour chaque offre comparée
"""

from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class CritereComparaison:
    MEILLEUR_PRIX = "MEILLEUR_PRIX"
    MEILLEUR_RAPPORT_SURFACE_PRIX = "MEILLEUR_RAPPORT_SURFACE_PRIX"
    MEILLEURE_LOCALISATION = "MEILLEURE_LOCALISATION"
    PONDERATION_PERSONNALISEE = "PONDERATION_PERSONNALISEE"


class Qualificatif:
    EXCELLENTE = "EXCELLENTE"
    BONNE = "BONNE"
    MOYENNE = "MOYENNE"
    A_EVITER = "A_EVITER"


class Comparaison(Base):
    __tablename__ = "comparaisons"

    id = Column(Integer, primary_key=True, index=True)
    utilisateur_id = Column(Integer, ForeignKey("utilisateurs.id"))
    critere_prioritaire = Column(String(50), default=CritereComparaison.PONDERATION_PERSONNALISEE)
    offre_recommandee_id = Column(Integer, ForeignKey("offres.id"), nullable=True)
    justification = Column(Text)
    date_comparaison = Column(DateTime, default=datetime.utcnow)

    resultats = relationship(
        "ResultatComparaison",
        back_populates="comparaison",
        cascade="all, delete-orphan",
    )


class ResultatComparaison(Base):
    __tablename__ = "resultats_comparaisons"

    id = Column(Integer, primary_key=True, index=True)
    comparaison_id = Column(Integer, ForeignKey("comparaisons.id", ondelete="CASCADE"))
    offre_id = Column(Integer, ForeignKey("offres.id"))

    ipm = Column(Float)           # Indice prix au m²
    icp = Column(Float)           # Indice de compétitivité prix
    ipg = Column(Float)           # Indice de pertinence géographique
    ifs = Column(Float)           # Indice de fiabilité source
    iog = Column(Float)           # Indice d'opportunité globale
    score_global = Column(Float)  # 0..100
    qualificatif = Column(String(20))

    comparaison = relationship("Comparaison", back_populates="resultats")
