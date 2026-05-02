"""
Modèle FiltreHistorique — Couche BASE DE DONNÉES.
Mémorise les derniers filtres utilisés par chaque administrateur.
"""

from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from datetime import datetime
from database import Base


class FiltreHistorique(Base):
    __tablename__ = "filtres_historique"

    id = Column(Integer, primary_key=True, index=True)
    utilisateur_id = Column(Integer, ForeignKey("utilisateurs.id"))

    budget_max = Column(Float, nullable=True)
    surface_min = Column(Float, nullable=True)
    surface_max = Column(Float, nullable=True)
    localisation = Column(String(120), nullable=True)
    source = Column(String(30), nullable=True)

    date_utilisation = Column(DateTime, default=datetime.utcnow)
