"""
Schémas Pydantic — Couche BASE DE DONNÉES (validation entrées/sorties API).
"""

from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional
from datetime import datetime


class LoginRequest(BaseModel):
    login: str
    mot_de_passe: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    utilisateur: "UtilisateurOut"


class UtilisateurOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nom_complet: str
    login: str
    email: EmailStr
    role: str
    est_actif: bool
    derniere_connexion: Optional[datetime] = None



