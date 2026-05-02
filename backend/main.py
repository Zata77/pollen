"""
Point d'entrée — application FastAPI Pollen.
Couche INTERFACE API.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import SessionLocal, init_db
from routes.auth_routes import router as auth_router
from routes.offer_routes import router as offer_router
from routes.dashboard_routes import router as dashboard_router
from routes.comparison_routes import router as comparison_router
from services.auth_service import initialiser_utilisateurs_par_defaut

app = FastAPI(
    title="Pollen — API",
    description="API de gestion des offres d'achat de terrains pour Les Jardins des Orangers.",
    version="1.0.0",
)

# === CORS pour le frontend React (dev: tout autoriser) ===
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()
    db = SessionLocal()
    try:
        initialiser_utilisateurs_par_defaut(db)
    finally:
        db.close()


@app.get("/")
def racine():
    return {
        "application": "Pollen",
        "version": "1.0.0",
        "documentation": "/docs",
    }


# === Inclusion des routes ===
app.include_router(auth_router)
app.include_router(offer_router)
app.include_router(dashboard_router)
app.include_router(comparison_router)
