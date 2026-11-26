# Riftbound Collection

Suivi personnel de collection de cartes Riftbound (TCG League of Legends) : grille filtrable de tout le catalogue, avec un toggle possédée / foil par carte.

Live : https://riftbound.lainocs.fr

## Stack

- Next.js (App Router) + Tailwind v4, déployable en un clic sur Vercel
- Postgres (Vercel Postgres / intégration Neon) via [Drizzle ORM](https://orm.drizzle.team/)
- Catalogue de cartes sourcé depuis l'API publique [Riftcodex](https://riftcodex.com/) (jamais requêtée à chaque page vue — voir plus bas)

## Setup local

1. Installer les dépendances : `npm install`
2. Copier `.env.example` en `.env.local` et renseigner `POSTGRES_URL` (une base Postgres locale ou une base Neon)
3. Créer le schéma : `npm run db:migrate`
4. Peupler le catalogue (~1450 cartes) : `npm run sync`
5. Lancer le serveur de dev : `npm run dev`

## Rafraîchir le catalogue

Le catalogue de cartes n'est jamais requêté en direct depuis les pages de l'app — il est mis en cache en DB et rafraîchi via deux voies :

- **Bouton "Actualiser le catalogue"** dans l'app (visible dans le header) : le navigateur télécharge lui-même le catalogue depuis l'API Riftcodex (CORS ouvert), puis l'envoie par lots à des Server Actions qui font l'upsert en DB. C'est la voie normale d'utilisation.
- **`npm run sync`** en local, en CLI, pour un refresh depuis ta machine.

> Riftcodex est protégé par Cloudflare, qui bloque les requêtes serveur-à-serveur émises depuis les IP de Vercel (challenge JS, `cf-mitigated: challenge`). Un cron Vercel qui ferait l'appel côté serveur ne fonctionnerait donc jamais — d'où le choix du bouton (le fetch a lieu dans le navigateur, depuis une IP résidentielle normale) plutôt qu'un cron serveur.

## Déploiement sur Vercel

1. Importer le repo dans Vercel
2. Ajouter l'intégration Postgres (Neon) depuis l'onglet Storage du projet → `POSTGRES_URL` est injecté automatiquement
3. (Optionnel) Définir `SITE_PASSWORD` pour activer un Basic Auth léger si le site doit devenir semi-public
4. Après le premier déploiement, lancer une fois `npm run db:migrate` pour créer le schéma, puis peupler le catalogue via le bouton "Actualiser le catalogue" dans l'app ou `npm run sync` en local

## Changer le schéma de la base

1. Modifier le schéma Drizzle, puis `npm run db:generate`.
2. Relire le fichier SQL créé dans `drizzle/`, et le commiter avec le code.
3. Au déploiement sur le VPS, la migration est appliquée avant la mise en ligne, après un export de la base.
   Une migration qui supprime des données est refusée tant que son fichier ne contient pas `-- destructif-confirmé`.

En local : `npm run db:migrate`. Ne plus utiliser `drizzle-kit push` sur la base de production.
Une colonne renommée ou supprimée se fait en deux déploiements : l'ancien code tourne encore pendant la migration.
