FROM node:22-bookworm-slim
WORKDIR /srv
COPY apps/api/package.json apps/api/package-lock.json apps/api/
COPY packages/contracts /srv/packages/contracts
WORKDIR /srv/apps/api
RUN npm ci
COPY apps/api /srv/apps/api
RUN npx prisma generate && npx tsc -p tsconfig.json
ENV NODE_ENV=production
EXPOSE 8088
CMD ["node", "dist/apps/api/src/main.js"]
