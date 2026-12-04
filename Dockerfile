# Application Next en mode standalone. next.config doit contenir :
#   output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
# Les variables NEXT_PUBLIC_* sont figees a la compilation : les declarer en ARG dans l etage build.
FROM node:26.14.0-alpine3.24 AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM deps AS build
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_OUTPUT=standalone
# adresse factice, exigee a l import du module de la base ; rien ne s y connecte a la compilation
RUN mkdir -p public && POSTGRES_URL=postgresql://build:build@127.0.0.1:5432/build npm run build

# migrations : lancees par app-deploy.sh depuis l image, avant la mise en ligne
FROM deps AS migrate
RUN mkdir /migrate && cd /migrate && npm install --no-audit --no-fund --no-package-lock \
  "drizzle-orm@$(node -p "require('/app/node_modules/drizzle-orm/package.json').version")" \
  "pg@$(node -p "require('/app/node_modules/pg/package.json').version")"

FROM node:26.14.0-alpine3.24
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=migrate /migrate/node_modules ./migrate/node_modules
COPY --from=build /app/scripts/db-migrate.mjs ./migrate/scripts/
COPY --from=build /app/drizzle ./migrate/drizzle
# seul dossier ecrit (monter un volume ou un tmpfs si le conteneur est en lecture seule)
RUN mkdir -p .next/cache && chown node:node .next/cache
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -q -O /dev/null http://127.0.0.1:3000/favicon.ico || exit 1
CMD ["node", "server.js"]
