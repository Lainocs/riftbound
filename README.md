# Riftbound Collection

Suivi personnel de collection de cartes Riftbound (TCG League of Legends) : grille filtrable de tout le catalogue, avec un toggle possédée / foil par carte.

## Stack

- Next.js (App Router) + Tailwind v4, déployable en un clic sur Vercel
- Postgres (Vercel Postgres / intégration Neon) via [Drizzle ORM](https://orm.drizzle.team/)
- Catalogue de cartes sourcé depuis l'API publique [Riftcodex](https://riftcodex.com/) (pas d'appel à chaque requête utilisateur — voir plus bas)

## Setup local

1. Installer les dépendances : `npm install`
2. Copier `.env.example` en `.env.local` et renseigner `POSTGRES_URL` (une base Postgres locale ou une base Neon)
3. Créer le schéma : `npm run db:push`
4. Peupler le catalogue (~1450 cartes) : `npm run sync`
5. Lancer le serveur de dev : `npm run dev`

## Rafraîchir le catalogue

Le catalogue de cartes n'est jamais requêté en direct depuis l'app — il est mis en cache en DB et rafraîchi via :

- `npm run sync` en local, à la demande
- Un cron Vercel quotidien (`vercel.json` → `/api/cron/sync-catalog`, protégé par le header `Authorization: Bearer $CRON_SECRET`) qui capte automatiquement les nouveaux sets

## Déploiement sur Vercel

1. Importer le repo dans Vercel
2. Ajouter l'intégration Postgres (Neon) depuis l'onglet Storage du projet → `POSTGRES_URL` est injecté automatiquement
3. Définir `CRON_SECRET` dans les variables d'environnement du projet
4. (Optionnel) Définir `SITE_PASSWORD` pour activer un Basic Auth léger si le site doit devenir semi-public
5. Après le premier déploiement, lancer une fois `npm run db:push` puis `npm run sync` (en local avec `POSTGRES_URL` pointé sur la base de prod, ou via une invocation manuelle de `/api/cron/sync-catalog`) pour peupler le catalogue
