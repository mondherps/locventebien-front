# CLAUDE.md

Ce fichier guide Claude Code sur le front de LocVenteBien.

## Présentation

Front de LocVenteBien, plateforme de location et de vente de logements inspirée d'Airbnb, pour la Tunisie
(villes tunisiennes, prix en dinars affichés « DT » ; réglages dans `src/utils/market.ts`).
Vue 3 + TypeScript + Vite, Vuetify 3, Tailwind CSS 3, Pinia, Vue Router, vue-i18n, Axios, Leaflet (cartes).
Le backend Spring Boot est dans le dépôt `locventebien` (API sous `/api`, JWT).

## Commandes

```bash
npm install          # installer les dépendances
cp .env.example .env # puis renseigner VITE_API_URL
npm run dev          # serveur de dev (http://localhost:5173)
npm run lint         # ESLint (corrige ce qui peut l'être)
npm run build        # type-check (vue-tsc) + build de production
```

## Structure

- `src/views/` : une page par route (`HomeView`, `ListingDetailView`, `NotFoundView`, `LoginView`, `DashboardView`, `host/CreateListingFlow`).
- `src/components/` : `layout/` (navbar, footer), `home/` (recherche ; critères lus et écrits dans l'adresse par `src/utils/search.ts`) et `listing/` (étapes du parcours de création d'annonce).
- `src/layouts/` : `DefaultLayout`.
- `src/service/` : appels à l'API. `axios.ts` crée l'instance (URL, ajout du token JWT, gestion 401/403).
- `src/i18n/` : langue affichée (`setLocale`, gardée dans `localStorage`) et textes français et arabes (vue-i18n).
- `src/config.ts` : lit `VITE_API_URL` (obligatoire).
- `src/router/index.ts` : routes et guard `beforeEach` (pages `meta.requiresAuth` et `/host/**` réservées aux connectés).
- Le token JWT est stocké dans `localStorage` sous la clé `token`, lu et modifié uniquement via `src/service/session.ts` (`isLoggedIn` est réactif).

## Règles du projet (à respecter pour tout nouveau code)

### Style et responsive
- **Tailwind** pour la mise en page, l'espacement et le responsive. Approche mobile-first : on écrit pour le téléphone, puis on ajoute `sm:`, `md:`, `lg:`.
- **Vuetify** pour les composants complexes : formulaires et validation, calendriers, modales, menus, notifications.
- Le reset Tailwind (`preflight`) est désactivé pour ne pas casser Vuetify : ne pas le réactiver.
- Pas de CSS global nouveau sauf nécessité ; préférer les classes Tailwind ou `<style scoped>`.
- Objectif visuel : interface premium type Airbnb, épurée, grandes photos, testée sur mobile.

### Code
- Composition API avec `<script setup lang="ts">`. TypeScript partout, pas de nouveau fichier `.js`.
- Un composant = un rôle. Au-delà d'environ 200 lignes, découper.
- Noms de composants en PascalCase et en anglais (`ListingCard.vue`), routes en kebab-case.
- Tous les appels API passent par un fichier de `src/service/` (jamais d'`axios` direct dans un composant).
- Les types des requêtes et réponses reprennent les noms des DTO du backend.
- État partagé dans Pinia (`src/stores/`) uniquement s'il sert à plusieurs pages.
- Deux langues, français (par défaut) et arabe : aucun texte affiché en dur. Le texte va dans `src/i18n/locales/fr.ts` et `ar.ts`
  (mêmes clés, vérifiées par le type `Messages`), puis `t('cle')`. Phrases entières, jamais de morceaux collés ;
  pluriels : 2 formes en français, 6 en arabe.
- Une page pas encore traduite porte `meta: { frenchOnly: true }` (tableau de bord, création d'annonce) : elle reste en français.
- L'arabe s'affiche de droite à gauche : `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start` au lieu de `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`.
- Les textes des hôtes restent dans leur langue : les entourer de `<bdi>`.
- Noms de villes : `src/utils/places.ts`. L'adresse du site et le serveur gardent le nom français (`?city=Sousse`).

### Sécurité
- Aucun secret ni fichier `.env` commité : ce dépôt est **public**.
- Toute nouvelle page réservée aux connectés porte `meta: { requiresAuth: true }`.

### Qualité
- `npm run lint` et `npm run build` doivent passer avant tout commit.
- Chaque écran est vérifié à trois largeurs : mobile (375 px), tablette (768 px), ordinateur (1280 px), en français et en arabe.

### Dette connue
- Vuetify définit aussi `px-4`, `mt-2`… en `!important` : une variante responsive Tailwind (`sm:px-10`) reste sans effet à côté. Écrire alors `px-[16px] sm:px-[40px]`.
- Étapes en double dans `components/listing/` (`StepLocation`, `StepLocationFloat`, `StepLocationSearch` ; `StepPrix` et `StepPricing`) : à fusionner.
- Tailwind v3 : migration vers v4 à prévoir plus tard.

## Méthode de travail (équipe d'agents)

- Le besoin vient d'une carte Trello du tableau LocVenteBien.
- Une carte = une branche `feature/<code-carte>-<titre-court>` = une pull request vers `main`.
- Ordre : `referent-technique` rédige le plan → le propriétaire valide → `dev-front` code → `testeur` vérifie → `referent-technique` relit → pull request.
- On ne merge jamais dans `main` sans l'accord du propriétaire.
- Commits au format Conventional Commits en français : `feat(uc-22): ...`, `fix: ...`, `chore: ...`.
- Les commentaires ajoutés sur Trello commencent par le rôle de l'agent (ex. « Référent technique : »).
