"""
Routes d'authentification — Couche INTERFACE API.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from schemas.user_schema import LoginRequest, TokenResponse, UtilisateurOut
from services.auth_service import authentifier, creer_jeton, get_utilisateur_courant
from models import Utilisateur

router = APIRouter(prefix="/api/auth", tags=["Authentification"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    utilisateur = authentifier(db, payload.login, payload.mot_de_passe)
    if not utilisateur:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Identifiants invalides ou compte désactivé.",
        )
    token = creer_jeton(utilisateur.id, utilisateur.login)
    return TokenResponse(
        access_token=token,
        utilisateur=UtilisateurOut.model_validate(utilisateur),
    )


@router.get("/me", response_model=UtilisateurOut)
def me(utilisateur: Utilisateur = Depends(get_utilisateur_courant)):
    return UtilisateurOut.model_validate(utilisateur)


@router.post("/logout")
def logout(_=Depends(get_utilisateur_courant)):
    # Côté client, il suffit de supprimer le token.
    return {"message": "Déconnecté avec succès."}
