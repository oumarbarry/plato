# Nuxt 4 app — multi-stage bun build → Nitro output.
FROM oven/bun:1 AS deps
WORKDIR /app

# Toolchain for native deps that compile via node-gyp (pulled in transitively
# by drizzle-kit / better-auth at install time).
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 make g++ && \
    rm -rf /var/lib/apt/lists/*

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .

# ─── Build: full Nuxt production build. Memory-hungry — kept OUT of the migrate
# path so a runtime migrator can run without it on small VMs. ───
FROM deps AS build
# Deterministic node-server output (self-contained .output/ — see Nuxt deploy docs)
ENV NITRO_PRESET=node-server
RUN bun run build

# Bundle the production migrator (drizzle-orm programmatic migrate + postgres
# driver) into one file so the slim runtime can self-migrate without node_modules.
RUN bun build server/db/migrate.ts --target=bun --outfile .output/db/migrate.js

# ─── Runtime: the built .output (bundles its own server deps) + migrations ───
FROM oven/bun:1-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=3000
COPY --from=build /app/.output ./.output
# SQL migrations read by the bundled migrator at ./server/db/migrations
COPY --from=build /app/server/db/migrations ./server/db/migrations
EXPOSE 3000
# Migrate-then-serve: idempotent on every boot — a fresh DB or a new release
# never needs an external migration step.
CMD ["sh", "-c", "bun ./.output/db/migrate.js && exec bun ./.output/server/index.mjs"]
