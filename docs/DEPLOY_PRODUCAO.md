# HERA · Operação na HostGator

Domínio autorizado `herasaude.duckdns.org`. Consulte o [registro da implantação](PROGRESSO_ETAPA_09.md) para saber a última etapa verificada. Acesso administrativo pelo agente SSH na porta 22022, com verificação estrita da chave conhecida conforme [guia da VPS](../deploy/VPS.md).

## Endereços e limites do protótipo

- [HERA](https://herasaude.duckdns.org/) e [HERA Insights](https://herasaude.duckdns.org/#demo).
- [Interface](https://herasaude.duckdns.org/healthz), [API](https://herasaude.duckdns.org/api/health) e [conectividade com PostgreSQL](https://herasaude.duckdns.org/api/health/db).
- Use somente contas, textos, imagens e documentos fictícios. A aplicação não é um prontuário nem uma fila oficial. SMTP não está configurado. A recuperação de senha por e-mail fica indisponível. Não há Ollama ou IA externa. O Care mantém as análises determinísticas.
- O fragmento `#demo` inicia o painel sem abrir uma sessão. A interface lê arquivos JSON com credenciais omitidas e o Caddy retira cookies e autorização antes de encaminhar recursos estáticos. Os cálculos são feitos no notebook com o motor de supressão, o gerador determinístico e o catálogo público do CNES. Não há consultas de demonstração à API, ao banco ou às sessões. Os dados ficam congelados na data da geração por 12 meses de referência, com série móvel de seis meses por seleção. Alguns municípios ficam sem amostra. O filtro municipal está em lista, o mapa usa limites estaduais. A API real de gestão requer sessão e papel adequado. Swagger e API de demonstração ficam desativados em produção.

## Arquitetura e operação

Projeto Compose `hera`. A única entrada web é o Caddy em TCP 80 e 443. A porta 22022 permanece reservada ao SSH. O Caddy usa a rede externa web para ACME e a rede interna proxy para a interface na porta 3000. A interface encaminha /api/ ao Fastify na porta 4000 pela rede interna application. Apenas o Fastify e PostgreSQL 17 participam de database, também interna. Sem saída de rede do backend para SMTP ou IA. A política dos quatro serviços é `unless-stopped`. As portas declaradas por EXPOSE nas imagens são internas.

O Caddy administra a emissão, o redirecionamento HTTP e a renovação automática. Preservar os volumes `hera_certificates` (/data), `hera_config` (/config) e `hera_pgdata` (/var/lib/postgresql/data). O frontend verifica /healthz, o backend verifica /api/health/db, o banco usa pg_isready. O Caddy precisa de verificação HTTPS externa, pois o Compose só confirma que está em execução.

### Manutenção na VPS

Comandos para o administrador na VPS. O script exige o arquivo /opt/hera/production.env de root com modo 0600, resolve os três arquivos de composição explicitamente, valida a origem, credenciais, imagens, volumes, redes e portas, e não carrega o override de desenvolvimento. Nunca exiba o ambiente resolvido ou o conteúdo de segredos. Há duas senhas independentes para a administração do PostgreSQL e o papel da aplicação. A sessão usa identificadores aleatórios gerados no servidor, com digest no banco.

```bash
cd /opt/hera/current
cd -P .
bash deploy/operate.sh check
bash deploy/operate.sh ps
bash deploy/operate.sh stats --no-stream
free -m
swapon --show
df -hT /
ufw status verbose
systemctl is-active ssh ufw fail2ban docker containerd
docker ps --format '{{.Names}} {{.Ports}}'
docker inspect -f '{{.Name}} reinícios={{.RestartCount}}' hera-{postgres,backend,frontend,caddy}-1
```

Consulte logs apenas localmente, restritos a um intervalo e serviço, por exemplo `bash deploy/operate.sh logs --since 5m --tail 30 backend`. Não publique logs brutos. Monitore espaço livre, latência, CPU, swap, reinícios e validade do certificado. O Docker usa rotação de três arquivos de 10 MiB por contêiner. Se houver pressão de memória, suspenda novas implantações e investigue o consumo antes de mudar limites.

### Preparar uma atualização no notebook

1. Use Node 24, o [roteiro de testes](TESTES.md), PostgreSQL isolado e apenas dados sintéticos. Verifique a versão de origem e o diff que vai compor a release. Separe um número inédito para cada novo pacote. Imagens locais postgres:17-bookworm e caddy:2-alpine para linux/amd64 devem estar disponíveis e conferidas. O script usa os Dockerfiles versionados, sem copiar o node_modules do notebook.
2. Execute os comandos abaixo em Bash, com RELEASE definido para a nova versão e DESTINO_SSH apontando para o usuário e servidor conhecidos. Confira o manifesto. Somente os itens listados são transferidos. Guarde o pacote e o código correspondente para reprodução. Não inclua o diretório frontend de preparação no envio.

```bash
set -euo pipefail
npm ci
npm run setup
npm run build
npm test
npm run lint
npm run typecheck
: "${RELEASE:?defina nova versão}" "${DESTINO_SSH:?defina destino conhecido}"
out="$(mktemp -d)/$RELEASE"
bash deploy/build-release.sh "$RELEASE" "$out"
node scripts/check-demo.mjs
cd "$out"
sha256sum -c SHA256SUMS
tar -cf - SHA256SUMS image-ids images.tar.gz compose.yaml compose.production.yaml compose.release.yaml \
  deploy/Caddyfile deploy/operate.sh deploy/check-release.py infrastructure/init.sh |
  ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -o IdentitiesOnly=yes -o ForwardAgent=no \
    -i ~/.ssh/hera_vps.pub -p 22022 "$DESTINO_SSH" \
    "set -e; cd /opt/hera/releases; mkdir -m 700 '$RELEASE'; cd '$RELEASE'; tar --no-same-owner -xpf -; sha256sum -c SHA256SUMS"
```

### Ativação na VPS

Antes de atualizar, faça e valide o backup. Confira os registros públicos A e AAAA, o acesso SSH, a origem HTTPS exata e a compatibilidade das migrations. O entrypoint da API executa prisma migrate deploy antes de iniciar o servidor. A configuração desta release fixa o domínio atual e recusa valores ausentes ou incoerentes antes da partida. A atualização não é atômica e pode interromper o serviço. Em uma atualização, o Caddy da versão anterior pode permanecer em execução. Pare-o durante a janela se a nova versão tiver de ser verificada sem tráfego.

```bash
set -euo pipefail
cd "/opt/hera/releases/${RELEASE:?informe a versão recebida}"
sha256sum -c SHA256SUMS
bash deploy/operate.sh check
docker load -i images.tar.gz
bash deploy/operate.sh start
bash deploy/operate.sh ps
bash deploy/operate.sh exec -T postgres psql -U postgres -d hera -c \
  'SELECT migration_name,finished_at,rolled_back_at FROM _prisma_migrations ORDER BY migration_name'
```

Com os serviços internos saudáveis e o esquema conferido, execute `bash deploy/operate.sh publish`. Valide HTTPS externamente e só então aponte /opt/hera/current para a versão conferida. O diretório da release deve manter seu nome original. Não troque senhas somente no arquivo, pois a inicialização do papel do banco acontece uma única vez.

## Backup, restauração e reversão

Antes de qualquer alteração de esquema, na VPS, use um diretório novo de root e um dump consistente. Preserve separadamente o arquivo de ambiente, os papéis e as permissões de banco, o código da release e os volumes do Caddy. Mantenha segredos e material TLS sob controle do administrador. Não copie para o repositório.

```bash
set -euo pipefail
umask 077
cd -P /opt/hera/current
destino="/opt/hera/backups/$(date -u +%Y%m%dT%H%M%SZ)-${PWD##*/}"
mkdir -m 700 "$destino"
bash deploy/operate.sh exec -T postgres pg_dump -U postgres -Fc hera > "$destino/hera.dump"
bash deploy/operate.sh exec -T postgres pg_restore --list < "$destino/hera.dump" > "$destino/inventario"
(cd "$destino" && sha256sum hera.dump inventario > SHA256SUMS && sha256sum -c SHA256SUMS)
```

A cópia inicial de esquema vazio está em /opt/hera/backups/b4d2a75-09.2-pre-publicacao. Ela antecede a homologação. Não contém registros posteriores. O armazenamento no mesmo disco não protege contra perda da VPS. Ainda não há agendamento, destino externo criptografado ou política de retenção definidos.

**Ensaio em PostgreSQL 17 isolado**. Use somente um dump sintético, sem montar o volume da produção ou conectá-lo à rede de teste. Confira SHA-256 e o inventário. Providencie os papéis necessários e crie um banco vazio com nome novo terminado em `_test`. Dentro do ambiente de teste, com o host de laboratório confirmado, execute o equivalente a estes comandos.

```bash
createdb -U postgres hera09_restore_test
pg_restore --exit-on-error --single-transaction -U postgres -d hera09_restore_test ensaio09.dump
psql -X -U postgres -d hera09_restore_test -c \
  'SELECT migration_name,checksum FROM _prisma_migrations WHERE finished_at IS NOT NULL ORDER BY 1'
```

Compare esquema, contagens e conteúdo sintético com a origem. No ensaio desta etapa foram idênticos os oito registros de migrations com checksums, a contagem de 22 tabelas incluindo a de ensaio e os 30 registros fictícios comparados linha a linha. Para uma recuperação real, use autorização específica, outra instância isolada, papéis compatíveis, validação de integridade e troca planejada de destino. Nunca restaure diretamente sobre o banco em uso.

**Rollback**. A primeira publicação não tem versão anterior homologada. Em incidente, use `cd -P /opt/hera/current` e `bash deploy/operate.sh stop caddy` para interromper o acesso web mantendo SSH, banco e volumes. Se houver risco de escritas indevidas, pare também frontend e backend. Preserve o estado e investigue. Não use reset, limpeza de volumes ou edição das migrations.

Em uma release posterior com esquema compatível, entre no diretório físico da versão anterior, confirme o manifesto, carregue suas imagens e execute check, start e publish como acima. O nome de projeto e os volumes continuam os mesmos. Confira saúde, autenticação e HTTPS antes de atualizar o link current. Mudar apenas o link não substitui os contêineres. Se o esquema não for compatível ou houver migration incompleta, mantenha a aplicação fechada e prepare correção progressiva ou recuperação autorizada em ambiente separado.

## Medições de 19/12/2026

Release b4d2a75-09.2, PostgreSQL 17.12, Caddy 2.11.9, Docker 29.10.2 e Compose 5.8.1. Seis amostras durante uma jornada sintética em Chromium. Os máximos por coluna não ocorreram necessariamente juntos.

| Serviço | Maior RAM observada | Maior CPU observada | Reinícios |
| --- | ---: | ---: | ---: |
| PostgreSQL | 82,61 MiB | 5,30% | 0 |
| Fastify | 204,20 MiB | 9,10% | 0 |
| Frontend | 82,71 MiB | 1,84% | 0 |
| Caddy | 22,22 MiB | 2,23% | 0 |

RAM disponível de 1.277 a 1.323 MiB, swap usada de 0 MiB e disco livre de 36,69 GiB. Amostras externas independentes com curl deram 69 ms para /, 88 ms para /healthz, 93 ms para /api/health e 90 ms para /api/health/db. O navegador exibiu o mapa em 469 ms e a tela de boas-vindas em 164 ms após carregar o painel. São medições pontuais, sem teste de concorrência ou garantia de latência.

### Conferência externa a cada atualização

```bash
curl -sSI http://herasaude.duckdns.org/
for endpoint in / /healthz /api/health /api/health/db /demo-index.json; do
  curl -fsS -o /dev/null -w "%{http_code} %{time_total}\n" "https://herasaude.duckdns.org$endpoint"
done
openssl s_client -connect herasaude.duckdns.org:443 -servername herasaude.duckdns.org \
  -verify_hostname herasaude.duckdns.org -verify_return_error </dev/null 2>/dev/null |
  openssl x509 -noout -issuer -dates -ext subjectAltName
npm run verificar -- https://herasaude.duckdns.org
```

Esperado HTTP 308 para HTTPS e 200 nas leituras HTTPS. Confirme o certificado público e as datas. O primeiro certificado tem validade até 20/03/2027 às 00h41 UTC. A renovação é administrada pelo Caddy e ainda não passou por um ciclo completo. O último comando deve ser executado no notebook com os arquivos da versão publicada.

## Homologação manual no iPhone

1. No Safari, abra o domínio por Wi-Fi e rede móvel. Confira o cadeado, o aviso de protótipo, as margens, a rolagem e o teclado em retrato e paisagem. Use somente dados fictícios e senha de teste inédita.
2. Crie uma conta sintética, confirme o diário vazio, alterne as quatro paletas e registre um item fictício. Abra a análise do Care. Saia, entre novamente e confirme a persistência.
3. Em Exames, escolha Escanear documento. Teste a câmera com uma folha fictícia, Fotos e Arquivos com imagem e PDF sintéticos. Verifique cancelamento, permissão negada, rotação, revisão manual e a opção de não anexar a imagem. Siga também os [casos manuais do Vision](../qa/docs/casos_de_teste_ocr.md).
4. Em Preparar consulta, escolha os itens do Passaporte e confira a prévia e o PDF salvo em Arquivos. Confira a legibilidade e a ausência dos itens desmarcados.
5. Em SUS, busque Sorocaba, SP, sem usar localização real. Registre uma jornada e uma solicitação de teste. Confira Minha espera e encerre a sessão.
6. Abra o [painel da banca](https://herasaude.duckdns.org/#demo), confirme o aviso de dados sintéticos, altere o mês, toque em SP, filtre um município e abra os relatórios. Verifique PDF, CSV e PNG no Safari e em Arquivos. A validação em Chromium não substitui o teste no aparelho.
## Bloom

Planejamento para uma futura janela autorizada. Nenhuma ação remota na Etapa 11.

1. Revalidar a versão realmente instalada e o histórico em _prisma_migrations. A versão pública pode anteceder a 009. Homologar também as migrations intermediárias na ordem, a partir de uma cópia isolada. Verificar cópia lógica privada, SHA-256, leitura integral e ensaio de restauração antes de migrar.
2. Gerar imagens versionadas com schema, cliente Prisma e arte da mesma revisão. Excluir referências, evidências e arquivos de ambiente. Usar exclusivamente a composição de produção, sem os overrides locais. Manter HERA_TEST=0, NODE_ENV=production e HERA_BLOOM_DEMO ausente. Preservar Caddy, certificados e volumes. Não publicar o laboratório ou o Swagger.
3. Validar `prisma migrate deploy` com a imagem da versão e conferir a 010 aditiva. Verificar saúde, sessão, importação e isolamento de uma conta sintética na homologação. Confirmar regras de doação e revisar retenção e privacidade antes da abertura.
4. Antes da primeira escrita, manter as imagens anteriores como opção de reversão. Depois da importação, o cliente legado não conhece Garden. Suspender escritas de contribuições em caso de reversão e reconciliar registros antes de reabri-las. Preservar a tabela nova, volumes e histórico. Nunca restaurar uma cópia antiga sobre dados posteriores sem plano de recuperação.
