# ---- Build stage: compile the Gatsby site on a pinned, supported Node LTS ----
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
# Runtime and build dependencies only: lint and test tools (devDependencies) run in CI, not here.
RUN npm ci --omit=dev --no-audit --no-fund

COPY . .

# Accept build arguments for environment variables
# Commit being built; written to /version.txt so a deploy can be verified from outside.
ARG GIT_SHA=unknown
ENV GIT_SHA=$GIT_SHA

RUN npm run build

# ---- Runtime stage: Nginx serving the static build ----
FROM nginx:alpine

# Links the image pushed to GHCR to this repository.
LABEL org.opencontainers.image.source="https://github.com/V1ctorLima/vlima.in"

WORKDIR /app

# Same paths as before: nginx serves /app/public (favicons included) and
# the deploy validation lists /app/src/pages.
COPY --from=build /app/public /app/public
COPY --from=build /app/src /app/src

RUN mkdir -p /etc/nginx/ssl /etc/nginx/conf.d

COPY nginx/nginx.conf /etc/nginx/nginx.conf
COPY nginx/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 80 443

ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
