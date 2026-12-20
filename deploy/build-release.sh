#!/usr/bin/env bash
# Executar na raiz do repositório com o build TypeScript atualizado.
set -euo pipefail
umask 077
release=${1:?informe a versão}
out=${2:?informe um novo diretório fora da árvore de fontes}
[[ "$release" =~ ^[a-z0-9][a-z0-9.-]{0,60}$ ]]
mkdir -m 700 "$out"
mkdir "$out"/{frontend,deploy,infrastructure}
node scripts/demo-static.mjs
# Apenas arquivos rastreados da interface, inclusive licenças OCR, e os agregados públicos.
git ls-files -z -- Dockerfile public scripts/serve.mjs | tar --null -T - -cf - | tar -C "$out/frontend" -xf -
cp dist/demo/demo-*.json "$out/frontend/public/"
# O processo Node roda sem privilégios. Somente recursos públicos entram neste contexto.
chmod -R a+rX "$out/frontend/public" "$out/frontend/scripts"
docker build --platform linux/amd64 -t "hera-frontend:$release" "$out/frontend"
tar -cf - package.json package-lock.json prisma.config.ts tsconfig.json backend/{Dockerfile,src,data,prisma} |
  docker build --platform linux/amd64 --target production -f backend/Dockerfile -t "hera-backend:$release" -
docker tag postgres:17-bookworm "hera-postgres:$release"
docker tag caddy:2-alpine "hera-caddy:$release"
images=()
for service in postgres backend frontend caddy; do
  tag="hera-$service:$release"
  test "$(docker image inspect -f '{{.Os}}/{{.Architecture}}' "$tag")" = linux/amd64
  images+=("$tag")
done
docker image inspect -f '{{.Id}}' "${images[@]}" > "$out/image-ids"
docker save "${images[@]}" | gzip -1 > "$out/images.tar.gz"
cp compose.yaml compose.production.yaml compose.release.yaml "$out/"
cp deploy/{Caddyfile,check-release.py,operate.sh} "$out/deploy/"
cp infrastructure/init.sh "$out/infrastructure/"
chmod 755 "$out/infrastructure/init.sh"
chmod 644 "$out/deploy/Caddyfile"
(cd "$out" && sha256sum image-ids images.tar.gz compose*.yaml deploy/* infrastructure/init.sh > SHA256SUMS)
