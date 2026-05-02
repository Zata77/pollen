# Pollen — Gestion des offres immobilières

> Application web de centralisation, comparaison et aide à la décision pour les offres d'achat de terrains de **Les Jardins des Orangers**.

---

## Objectif

Pollen remplace la gestion dispersée actuelle (WhatsApp, appels, plateformes Avito/Mubawab) par un **outil centralisé** permettant à l'administrateur de :

- enregistrer toutes les offres reçues (client direct ou courtier),
- filtrer, comparer et visualiser géographiquement,
- obtenir une **recommandation intelligente** basée sur 5 indices objectifs (IPM, ICP, IPG, IFS, IOG),
- recevoir des alertes d'opportunités automatiques.

---

## Architecture (3 couches strictement séparées)

```
┌──────────────────────────────────────────────────┐
│         A. INTERFACE (React + Tailwind)          │
│  Pages, composants, formulaires, cartes, KPIs    │
└─────────────────────┬────────────────────────────┘
                      │ HTTP/JSON
┌─────────────────────▼────────────────────────────┐
│            B. TRAITEMENT (services/)             │
│   auth · offer · filter · comparison · dashboard │
│  (logique métier pure, aucune dépendance UI/DB)  │
└─────────────────────┬────────────────────────────┘
                      │ SQLAlchemy ORM
┌─────────────────────▼────────────────────────────┐
│            C. BASE DE DONNÉES (models/)          │
│  Utilisateur · Offre · Image · Filtre · Compar.  │
│              SQLite (→ PostgreSQL prêt)          │
└──────────────────────────────────────────────────┘
```



## Installation et lancement

### Prérequis
- Python 3.10+ et `pip`
- Node.js 18+ et `npm`

### 1. Backend (FastAPI + SQLite)

```bash
cd backend

# Environnement virtuel (recommandé)
python -m venv venv
source venv/bin/activate    # Linux/macOS
# venv\Scripts\activate     # Windows

# Dépendances
pip install -r requirements.txt

# Initialisation de la base + données de test
python seed.py

# Démarrage de l'API
uvicorn main:app --reload
```

L'API est ensuite disponible sur **http://127.0.0.1:8000** et la documentation Swagger interactive sur **http://127.0.0.1:8000/docs**.

### 2. Frontend (React + Vite)

```bash
cd frontend

npm install
npm run dev
```

L'interface est disponible sur **http://localhost:5173**.

> Le proxy Vite redirige automatiquement les appels `/api/*` vers le backend sur le port 8000 — aucune configuration CORS supplémentaire nécessaire en développement.

### 3. Comptes par défaut

| Identifiant | Mot de passe |
|-------------|--------------|
| `admin`     | `admin123`   |
| `sara`      | `sara123`    |

---

## Structure du projet

```
pollen-web/
├── backend/
│   ├── main.py                 # Point d'entrée FastAPI
│   ├── database.py             # Config SQLAlchemy
│   ├── seed.py                 # Données de test (2 admins + 12 offres)
│   ├── requirements.txt
│   ├── data/                   # SQLite (généré au seed)
│   ├── models/                 # COUCHE BASE DE DONNÉES
│   │   ├── user.py
│   │   ├── offer.py
│   │   ├── comparison.py
│   │   └── filter_history.py
│   ├── schemas/                # Validation Pydantic
│   │   ├── user_schema.py
│   │   ├── offer_schema.py
│   │   └── comparison_schema.py
│   ├── services/               # COUCHE TRAITEMENT
│   │   ├── auth_service.py
│   │   ├── offer_service.py
│   │   ├── filter_service.py
│   │   ├── comparison_service.py    # IPM, ICP, IPG, IFS, IOG
│   │   └── dashboard_service.py
│   └── routes/                 # Routes API
│       ├── auth_routes.py
│       ├── offer_routes.py
│       ├── dashboard_routes.py
│       └── comparison_routes.py
│
└── frontend/
    ├── package.json
    ├── vite.config.js          # proxy /api → backend
    ├── tailwind.config.js      # palette Pollen
    ├── index.html
    └── src/                    # COUCHE INTERFACE
        ├── main.jsx
        ├── App.jsx             # Router
        ├── api/                # Client axios
        ├── utils/              # AuthContext, formatters
        ├── components/         # Sidebar, Topbar, KPICard, OffreCard…
        ├── layouts/MainLayout.jsx
        ├── pages/              # 8 pages (Login, Dashboard, Offres,
        │                       #          OffreForm, OffreDetail,
        │                       #          Filtrage, Carte, Comparaison,
        │                       #          Parametres)
        └── styles/index.css    # Tailwind
```

---

## Les 5 indices de comparaison

| Indice | Signification | Calcul |
|---|---|---|
| **IPM** | Indice prix au m² | `prix / surface` |
| **ICP** | Compétitivité prix | Score 0–100 selon l'écart par rapport au prix moyen au m² de la zone (quartier > ville > global). 0 % d'écart = 50 ; –25 % = 100 ; +25 % = 0 |
| **IPG** | Pertinence géographique | 90 si même quartier qu'une offre comparée, 60 même ville, 35 sinon. Bonus densité +1 par offre proche (max +10) |
| **IFS** | Fiabilité source | Client direct = 90, Courtier = 65. Pénalité d'ancienneté de –5 par mois au-delà de 2 mois (max –30) |
| **IOG** | Indice global | **Score final pondéré** sur 100. Pondération par défaut : ICP 40 %, IPG 30 %, IFS 20 %, surface/prix 10 % |

### Qualificatifs
- **EXCELLENTE** : score ≥ 80
- **BONNE** : 65 – 79
- **MOYENNE** : 45 – 64
- **À ÉVITER** : < 45

L'API renvoie automatiquement une **justification en langage naturel** :

> *« L'offre POLLEN-2026-002 (Terrain résidentiel Targa) affiche un prix au m² aligné sur la moyenne de la zone, provient d'une source très fiable, est très bien située, avec un score global de 72.4/100 (bonne). »*

---

## Principales routes API

| Méthode | Route | Description |
|---|---|---|
| POST | `/api/auth/login` | Connexion (retourne JWT) |
| GET | `/api/auth/me` | Profil utilisateur courant |
| GET | `/api/offres` | Lister toutes les offres |
| POST | `/api/offres` | Créer une offre (ID auto `POLLEN-AAAA-NNN`) |
| PUT | `/api/offres/{id}` | Modifier une offre |
| DELETE | `/api/offres/{id}` | Supprimer une offre |
| POST | `/api/offres/filtrer` | Filtrage avancé combiné |
| GET | `/api/offres/filtres/recents` | Historique des filtres |
| GET | `/api/dashboard/kpi` | KPI tableau de bord |
| GET | `/api/dashboard/graphiques` | Données pour graphiques |
| GET | `/api/dashboard/alertes` | Alertes opportunités/expirations |
| POST | `/api/comparaisons` | Lancer une comparaison intelligente |

Toutes les routes sont protégées par JWT (sauf `/login`). Une documentation interactive complète est disponible sur `/docs`.

---

## Charte graphique

| Rôle | Couleur |
|---|---|
| Fond principal | `#F8FAF5` |
| Couleur principale (or olive) | `#D4A64A` |
| Vert olive | `#3F5F45` |
| Texte principal | `#1F2933` |
| Texte secondaire | `#6B7280` |
| Bordures | `#E5E7EB` |
| Succès | `#2E7D52` |
| Alerte | `#B8860B` |
| Danger | `#C0392B` |

Police : **Inter** (Google Fonts).

---

## Roadmap v2.0 (améliorations possibles)

- **Géocodage automatique** depuis l'adresse (Nominatim/Mapbox)
- **Upload réel d'images** (stockage local ou S3)
- **Migration PostgreSQL** (changer une seule ligne dans `database.py`)
- **Notifications push** WhatsApp/email pour les opportunités détectées
- **Multi-utilisateurs** avec rôles (administrateur, analyste, lecteur seul)
- **Export PDF** des comparaisons (au-delà du CSV actuel)
- **Historique des prix** pour suivre l'évolution d'une zone
- **Module mobile responsive** dédié pour la saisie sur le terrain
- **Tests unitaires & e2e** (pytest + Playwright)

---

## Licence

Projet réalisé pour Les Jardins des Orangers — Équipe 11.2.
