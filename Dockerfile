FROM node:24-alpine
WORKDIR /app
COPY public/ ./public/
COPY scripts/serve.mjs ./scripts/serve.mjs
USER node
ENV HOST=0.0.0.0 PORT=3000
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=6s --retries=3 CMD node -e "fetch('http://127.0.0.1:3000/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","scripts/serve.mjs"]
