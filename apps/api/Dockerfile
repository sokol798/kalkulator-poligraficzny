# Serwer kont DrukStudio. Node.js 24 uruchamia pliki TypeScript bez budowania.
FROM node:24-alpine
# Etykieta pozwala aktualizacji usuwać tylko stare obrazy DrukStudio (nie rusza obrazów innych aplikacji).
LABEL pl.drukstudio.app=drukstudio-api

ENV NODE_ENV=production \
    DATA_DIR=/data \
    HOST=0.0.0.0 \
    PORT=8787 \
    NODE_OPTIONS=--disable-warning=ExperimentalWarning

WORKDIR /app
COPY package.json ./
# Instalujemy tylko to, czego serwer potrzebuje do działania (wysyłka e-maili).
RUN npm pkg delete devDependencies && npm install --omit=dev --no-audit --no-fund && npm cache clean --force
COPY src ./src

# Dane leżą w /data (katalog z dysku serwera): uzytkownicy, baza, kopia. Serwer działa bez uprawnień administratora.
RUN mkdir -p /data/uzytkownicy /data/baza /data/kopia && chown -R node:node /data
USER node
VOLUME /data
EXPOSE 8787

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8787/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "src/server.ts"]
