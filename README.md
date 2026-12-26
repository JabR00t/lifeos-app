# LifeOS

Une seule application pour tes cinq piliers : **Productivité & Études**, **Santé & Bien-être**, **Lecture & Loisirs**, **Spiritualité** et **Développement personnel**.

Trois harmonies de couleurs (Corail par défaut, Océan, Prune) en mode clair et sombre, interface entièrement responsive, sans inscription : toutes les données restent dans le navigateur.

## Technologies

| Rôle | Outil |
|---|---|
| Interface | [React 19](https://react.dev) |
| Outil de build | [Vite](https://vite.dev) |
| Styles | [Tailwind CSS 4](https://tailwindcss.com) |
| Navigation | React Router (HashRouter) |
| Données | [Zustand](https://zustand.docs.pmnd.rs) + localStorage |
| Animations | [Motion](https://motion.dev) |
| Icônes | [Lucide](https://lucide.dev) |
| Polices | Inter et Instrument Serif (installées localement, sans Google Fonts) |

## Lancer le projet

Prérequis : **Node.js 20.19 ou plus récent** (`node -v` pour vérifier).

```bash
npm install      # une seule fois, installe les dépendances
npm run dev      # lance le site sur http://localhost:5173
```

Autres commandes :

```bash
npm run build    # version optimisée dans le dossier dist/
npm run preview  # teste la version optimisée
```

## Structure

```text
lifeos-app/
├── index.html                 # page HTML unique (applique le thème avant l'affichage)
├── public/favicon.svg
├── src/
│   ├── main.jsx               # point d'entrée : polices, styles, <App />
│   ├── App.jsx                # routes et thème clair / sombre
│   ├── index.css              # palette, Tailwind, styles de base
│   ├── components/
│   │   ├── layout/            # Shell (menu, barre mobile), PageHeader, Logo
│   │   └── ui/                # Card, Button, Modal, Ring, Bars, Segmented, Stat, toast…
│   ├── pages/                 # une page par écran
│   │   ├── Welcome.jsx        # page de bienvenue
│   │   ├── Dashboard.jsx      # tableau de bord du jour
│   │   ├── Productivity.jsx   # Pomodoro, tâches, calendrier, échéances
│   │   ├── Health.jsx         # hydratation, sommeil, activité, conseil
│   │   ├── Reading.jsx        # bibliothèque, objectifs, semaine, journal
│   │   ├── Spiritual.jsx      # prières (horaires réels), Coran, objectifs, verset
│   │   ├── Growth.jsx         # objectifs, habitudes, bilan, progrès
│   │   └── Settings.jsx       # profil, thème, sauvegarde, réinitialisation
│   ├── store/index.js         # un store Zustand persistant par pilier
│   ├── lib/                   # dates, stockage, navigation, icônes
│   └── data/content.js        # citations et conseils bien-être
└── vite.config.js
```

**Ajouter une page :** créer `src/pages/MaPage.jsx`, ajouter sa route dans `src/App.jsx` et son lien dans `src/lib/nav.js`.

## Données et services externes

- Chaque pilier enregistre ses données sous sa propre clé `lifeos:<pilier>` dans le localStorage. Des exemples sont chargés à la première visite ; **Paramètres → Réinitialiser** vide un pilier.
- **Paramètres → Exporter / Importer** : sauvegarde complète au format JSON (non chiffrée, à garder en lieu sûr).
- Services publics utilisés, sans clé d'API :
  - [Open Library](https://openlibrary.org) : recherche de livres et couvertures (seul l'ISBN ou le titre recherché est envoyé) ;
  - [Aladhan](https://aladhan.com) : horaires de prière du jour par ville, méthode officielle du Maroc ;
  - [Al Quran Cloud](https://alquran.cloud) : verset aléatoire et traduction de M. Hamidullah.
- Sans connexion, l'application fonctionne : couvertures typographiques, horaires de prière indicatifs.

## Accessibilité

Navigation au clavier, fenêtres `<dialog>` natives (touche Échap), contrastes vérifiés en clair et en sombre, et animations réduites si l'appareil le demande.
