# Nuxt 4 app — multi-stage bun build → standalone Nitro output.
FROM oven/bun:1 AS deps
WORKDIR /app

# Install deps with the committed lockfile (postinstall runs `nuxt prepare`)
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .

# ─── Build: full Nuxt production build (memory-hungry, kept out of the
# migrate path). Prod builds emit no sourcemaps (nuxt.config `$development`
# gate); `bun --smol` keeps GC aggressive so the build fits small VMs. ───
FROM deps AS build
ENV NITRO_PRESET=node-server
RUN bun --smol run build

# Bundle the production migrator into one file so the slim runtime can
# self-migrate without node_modules.
RUN bun build server/db/migrate.ts --target=bun --outfile .output/db/migrate.js

# ─── Runtime: the built .output (bundles its own server deps) + migrations ───
FROM oven/bun:1-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=3000
COPY --from=build /app/.output ./.output
COPY --from=build /app/server/db/migrations ./server/db/migrations
EXPOSE 3000
# Migrate-then-serve: idempotent on every boot — a fresh DB or a new release
# never needs an external migration step.
CMD ["sh", "-c", "bun ./.output/db/migrate.js && exec bun ./.output/server/index.mjs"]
