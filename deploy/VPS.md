# Preparação da HERA para a VPS NVMe 2 da HostGator

**Histórico da Etapa 08, anterior à publicação.** A operação atual está documentada no [guia de produção da Etapa 09](../docs/DEPLOY_PRODUCAO.md). Configuração remota de 19/12/2026 e auditoria local da branch `feature/fullstack-implementation`, base `b4d2a75`. A [validação anterior em Docker](../docs/DOCKER-ARCH.md) incluiu a imagem final do backend e Caddy com certificado local. O domínio, os certificados públicos e a carga de produção ainda precisam de homologação. Consulte também o [registro de retomada](../docs/PROGRESSO_ETAPA_08.md).

## Executado na VPS em 19/12/2026

O acesso usou o agente SSH já existente, a identidade pública do projeto e a verificação estrita do host previamente registrado. O destino e a porta da conexão foram conferidos na sessão remota. Mantivemos a configuração de autenticação, o SSH na porta TCP 22022 e o Fail2ban ativo. Não houve reinicialização, atualização de distribuição, instalação de IA, envio de arquivos da aplicação ou mudança de DNS.

| Item | Antes | Estado verificado ao terminar |
| --- | --- | --- |
| Plataforma | Ubuntu 22.04.5 LTS, amd64, KVM, 1 vCPU | Mesma plataforma |
| Memória | 1.967 MiB de RAM, cerca de 1,5 GiB disponíveis | 1.358 MiB disponíveis na última amostra |
| Disco | Raiz ext4 de 49 GiB, cerca de 42 GiB livres | 38,99 GiB livres |
| Swap | Ausente | Arquivo de 2 GiB ativo, sem uso na amostra |
| Docker | Ausente | Engine e CLI 29.10.2, containerd 2.4.3, Buildx 0.39.1, Compose 5.8.1 |
| UFW | Inativo, sem regras de usuário | Ativo em IPv4 e IPv6, habilitado no boot |
| Aplicação | Sem instalação em `/opt/hera` | Somente diretórios vazios, zero contêineres e zero volumes Docker |

### Cópias de segurança e swap

1. Conferimos o tipo de sistema de arquivos, espaço, swap ativa, entradas persistentes, integridade do fstab e ausência de arquivos conflitantes. Antes de editar, guardamos cópias com permissões originais do fstab, do UFW e dos diretórios de fontes e chaveiros APT sob `/root/hera-infra-08-inicial`, de acesso exclusivo do administrador. O manifesto SHA-256 foi verificado antes e depois. Há também registros das regras anteriores à ativação do UFW e da instalação. Preserve esse diretório fora das releases.
2. Criamos `/swapfile` com alocação integral por `dd`, criação exclusiva e 2.147.483.648 bytes. O arquivo pertence a root e tem modo `0600`. Executamos `mkswap` e `swapon` somente sobre o novo arquivo. A [documentação do Ubuntu sobre swapon](https://manpages.ubuntu.com/manpages/jammy/en/man8/swapon.8.html) explica a restrição a arquivos esparsos.
3. Após comparar o original com o backup, incluímos uma vez a linha `/swapfile none swap sw 0 0` no fstab e recarregamos as unidades com `systemctl daemon-reload`. O comando `findmnt --verify` retornou zero erros e um aviso de arquivo regular em /swapfile. A unidade gerada pelo systemd está ativa e `swapon --show` confirmou 2 GiB. Não recrie o arquivo se a swap já estiver configurada.
4. Criamos `/opt/hera` e `/opt/hera/releases` com modo `0750` e `/opt/hera/backups` com `0700`, todos root:root. Não armazenar credenciais em diretórios de releases.

### Docker e rotação

Seguimos a [instalação oficial para Ubuntu](https://docs.docker.com/engine/install/ubuntu/). A chave pública foi baixada via HTTPS, conferida e associada exclusivamente à fonte por `Signed-By`. A fonte está em `/etc/apt/sources.list.d/docker.sources`, canal stable de Jammy para amd64, com chaveiro em `/etc/apt/keyrings/docker.asc`. A simulação e a execução do APT registraram cinco instalações, zero remoções e zero atualizações de outros pacotes. Foram instalados `docker-ce`, `docker-ce-cli`, `containerd.io`, `docker-buildx-plugin` e `docker-compose-plugin`. Docker e containerd estão ativos e habilitados no boot.

Não havia `/etc/docker/daemon.json`. O novo arquivo foi criado antes da primeira partida, com [rotação de logs por contêiner](https://docs.docker.com/engine/logging/drivers/json-file/).

```json
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "3" }
}
```

`dockerd --validate` aprovou a configuração e `docker info` confirmou json-file, overlayfs e cgroup v2. Conferimos as versões do cliente, servidor, Compose e Buildx. O `hello-world` oficial foi executado sem rede, sem portas, sem capacidades adicionais e com sistema de arquivos somente leitura. O teste exibiu a mensagem de sucesso e terminou com remoção automática do contêiner descartável. Apenas sua imagem permaneceu. Não foi feito teste de saturação dos logs. Em alteração futura, copie a configuração anterior e mescle os campos sem substituir parâmetros de terceiros.

### Firewall e salvaguarda do SSH

Antes da ativação, conferimos escutas, regras e políticas existentes. As políticas padrão já negavam entrada e encaminhamento e permitiam saída. Incluímos as permissões TCP na ordem 22022, 80, 443 e verificamos os dois conjuntos de regras antes de habilitar o [UFW](https://ubuntu.com/server/docs/how-to/security/firewalls/). Não liberamos SSH em outra porta nem HTTP/3 em UDP.

A primeira sessão ficou aberta. Uma segunda conexão sem multiplexação confirmou que a autenticação continuava funcionando. Identificamos que a unidade do UFW estava desabilitada no systemd apesar de o firewall estar ativo. Executamos `systemctl enable --now ufw.service`, conferimos uma nova conexão independente e verificamos que a sessão original ainda respondia. Nos dois momentos usamos reversão temporária de cinco minutos, cancelada após confirmar o acesso. Não restaram temporizadores de reversão.

O diagnóstico final mostrou apenas SSH e o resolvedor DNS em loopback. As portas 80 e 443 estão permitidas e livres. A política externa da hospedagem e a acessibilidade pública dessas portas permanecem sem validação. As cadeias NAT do Docker e DOCKER-USER estavam presentes. [Portas publicadas pelo Docker podem contornar o UFW](https://docs.docker.com/engine/network/packet-filtering-firewalls/). A barreira principal é manter os serviços privados sem `ports` e auditar toda composição efetiva. Não desative a integração do Docker com o firewall.

### Conferência remota sem alteração

**No notebook**, confira o agente no terminal que fará a conexão. O primeiro comando verifica se a identidade da HERA está disponível para assinatura. O segundo abre uma conexão independente, exige a identidade conhecida da VPS e evita tentativas de senha. Use o destino já conferido do projeto na variável local `HERA_SSH_DESTINO`.

```sh
ssh-add -T ~/.ssh/hera_vps.pub &&
  ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -o UpdateHostKeys=no \
    -o IdentitiesOnly=yes -o ForwardAgent=no -o ControlPath=none \
    -i ~/.ssh/hera_vps.pub -p 22022 "${HERA_SSH_DESTINO:?defina o destino SSH conhecido}"
```

Se o agente estiver indisponível, recupere o acesso no notebook antes de tentar novamente. Se a identidade do servidor divergir, interrompa a conexão e confira a identidade por um canal confiável. Mantenha a primeira sessão aberta e repita a conexão em outro terminal com acesso ao mesmo agente. Confirme que ambas respondem antes de sair.

**Na VPS**, após autenticar, confira o estado atual com os comandos abaixo. Preserve a swap e as regras existentes.

```sh
free -m
df -hT /
swapon --show
findmnt --verify
systemctl is-active swapfile.swap docker containerd ufw ssh fail2ban
systemctl is-enabled docker containerd ufw
ufw status verbose
ss -lntu
docker version
docker compose version
docker buildx version
docker info --format '{{.LoggingDriver}} {{.Containers}}'
dockerd --validate --config-file=/etc/docker/daemon.json
docker ps -a
docker volume ls
stat -c '%a %U:%G %n' /swapfile /opt/hera /opt/hera/backups /opt/hera/releases
(cd /root/hera-infra-08-inicial && sha256sum -c --quiet SHA256SUMS)
```

## Arquitetura da entrega

| Serviço | Configuração |
| --- | --- |
| Interface | O `Dockerfile` da raiz serve `public/` na porta interna 3000, responde a `/healthz` e encaminha `/api/` ao backend. |
| Backend | O `backend/Dockerfile` compila TypeScript. A imagem final aplica as migrations versionadas antes de iniciar o Fastify na porta interna 4000. |
| PostgreSQL | O volume `pgdata` guarda os dados. O script `infrastructure/init.sh` prepara o usuário da aplicação na primeira inicialização de um banco vazio. |
| Caddy | O arquivo de produção acrescenta o proxy com HTTPS e volumes de certificados e configuração. Apenas o proxy publica 80 e 443. |

A composição de produção foi resolvida localmente com parâmetros sintéticos e `--env-file /dev/null`, sem iniciar serviços. O PostgreSQL participa apenas da rede interna `database`. O backend participa de `database` e `web`. Frontend e Caddy usam apenas `web`. O proxy recebe tráfego público e encaminha a `frontend:3000`, que encaminha `/api/` a `backend:4000`. Os três serviços na rede web podem se comunicar entre si. Não conecte contêineres de demonstração ou de terceiros a essa rede.

O health check do banco usa `pg_isready`, o backend consulta `/api/health/db` e o Dockerfile da interface testa `/healthz`. O Compose condiciona a partida de cada camada à saúde da anterior. O Caddy não tem health check explícito na composição. Após publicação, verifique o caminho público HTTPS separadamente e monitore expiração do certificado e falhas da API. Uma resposta positiva de `/healthz` sozinha não comprova acesso ao banco.

## Auditoria local e decisões antes do deploy

### Variáveis e sessão

| Variável | Tratamento em produção |
| --- | --- |
| `DOMAIN` | Obrigatória no Compose. Nome DNS público sem protocolo, caminho ou barra. |
| `APP_ORIGIN` | Obrigatória na prática. Origem HTTPS exata do mesmo domínio, sem barra final. Sem ela o Compose aceita o padrão de desenvolvimento e o Fastify recusa a inicialização. |
| `POSTGRES_PASSWORD` | Obrigatória, exclusiva do administrador do novo banco. |
| `APP_DB_PASSWORD` | Obrigatória, independente da anterior. Usar segredo aleatório seguro para URL, pois o Compose o interpola diretamente em `DATABASE_URL`. |
| `SMTP_URL` e `MAIL_FROM` | Opcionais em conjunto. Recuperação por e-mail depende deles e de transporte SMTPS. |
| `NODE_ENV`, `TRUST_CADDY`, `BEHIND_PROXY` | Definidas pelos arquivos da composição. Preservar produção e a cadeia de proxies sem publicar as portas internas. |
| `HERA_TEST`, `HERA_DEMO`, `CARE_LOCAL_AI`, `ALLOW_REMOTE_AI` | Manter ausentes ou desligadas na instalação real. Não incluir os complementos de teste, desenvolvimento, IA ou demonstração. |

Forneça os segredos novos somente no servidor por meio de arquivo restrito fora da árvore da aplicação ou mecanismo equivalente. Não imprima a configuração resolvida com valores reais. O Docker concede privilégios elevados a quem controla seu socket. Restrinja esse acesso.

O Fastify em produção emite o cookie `__Host-hera` com Secure, HttpOnly, SameSite Strict, caminho raiz e sem Domain. As escritas exigem origem exata, JSON e o cabeçalho da HERA. O Caddyfile usa o domínio como endereço e permite [HTTPS automático](https://caddyserver.com/docs/automatic-https). A futura emissão exige conferir os registros DNS, inclusive IPv6 se houver, e as portas externas. Os volumes `certificates` em /data e `config` em /config precisam persistir. Não exponha conteúdo ou chaves desses volumes.

### Capacidade

Com 1 vCPU e cerca de 2 GiB, a pilha sem IA é candidata a uma demonstração de baixo tráfego. Falta medir carga em homologação. Uma amostra local de desenvolvimento com `docker stats --no-stream` registrou cerca de 192 MiB no backend, 35 MiB no frontend e 31 MiB no PostgreSQL. Essa amostra não inclui Caddy e não representa o consumo sob carga na VPS.

Como orçamento inicial de planejamento, reservar 300 a 500 MiB para backend e migrations, 250 a 400 MiB para PostgreSQL e 100 a 200 MiB para frontend e proxy juntos. O total estimado de 650 a 1.100 MiB deixa margem estreita nos picos. Não foram aplicados limites de memória ou CPU. O pool da aplicação admite até oito conexões. Consultas simultâneas, geração de indicadores, migrations, imagens e backups podem elevar o consumo. A swap pode amortecer picos, com custo de latência. Antes de abrir acesso amplo, medir memória disponível, uso de swap, CPU, latência e espaço em disco. A rotação dos logs não limita imagens, WAL ou backups.

### Imagens e releases futuras

Recomenda-se compilar localmente para `linux/amd64`, usando o Dockerfile de interface e o estágio final `production` do backend. Isso evita executar instalação de dependências, compilação TypeScript e geração do Prisma sob a memória limitada da VPS. As migrations ainda acontecem na partida do backend. Validar domínio, segredos e backup **antes** dessa partida.

Após autorização, gerar imagens versionadas pelo commit, exportar com [docker image save](https://docs.docker.com/reference/cli/docker/image/save/), conferir SHA-256 no destino e importar com [docker image load](https://docs.docker.com/reference/cli/docker/image/load/). A composição atual usa `build` sem nome de imagem explícito para frontend e backend. Para imagens pré-montadas, preparar um arquivo de release que fixe os dois campos `image` nas tags importadas e impeça rebuild ou pull inesperado. Fixar também versões ou digests de PostgreSQL e Caddy. Conferir a configuração resolvida antes de usar `--no-build`.

Manter o nome do projeto Compose estável entre releases. Preservar os caminhos relativos de compose.yaml, compose.production.yaml, deploy/Caddyfile e infrastructure/init.sh. Não enviar o contexto de desenvolvimento completo. Guardar a versão anterior e verificar compatibilidade de esquema antes de reverter imagens.

### Backup e restauração futuros

- O volume `pgdata` é montado em /var/lib/postgresql/data. O script de inicialização cria o papel da aplicação somente no primeiro banco vazio. Variáveis novas não substituem a senha de um banco já inicializado.
- Antes de cada migration e em rotina aprovada, gerar [pg_dump em formato custom](https://www.postgresql.org/docs/17/app-pgdump.html) com permissões restritas. Registrar a versão do banco, o commit e as migrations. Calcular SHA-256 e conferir o inventário. Preservar separadamente os papéis e a configuração necessária à recuperação. Proteger também os volumes do Caddy em cópia consistente.
- Ensaiar [pg_restore](https://www.postgresql.org/docs/17/app-pgrestore.html) com interrupção em erro em banco vazio e isolado, com papéis compatíveis. Validar migrations, contagens e integridade antes de considerar a cópia recuperável. Usar dados sintéticos em ensaios e respeitar a autorização de tratamento para qualquer restauração real. Não executar testes sobre o banco ativo.
- Definir retenção, objetivo de recuperação e destino criptografado fora do servidor antes de receber dados reais. Cópias em /opt/hera/backups compartilham o disco da VPS. Não foi configurado agendamento nem contratado armazenamento. Preservar volumes ao trocar de release.

### Demonstração sintética isolada

O bloqueio em `backend/src/observatory.ts` exige simultaneamente a opção de demonstração e ambiente diferente de produção. A composição de demonstração sozinha não libera a rota em produção. Não reduzir a proteção nem iniciar o backend real em modo de desenvolvimento.

Para futura apresentação pública, preferir gerar localmente um conjunto estático de agregados exclusivamente sintéticos, com a mesma supressão do motor, para um conjunto definido de períodos e territórios. Servir um cliente próprio de leitura em origem separada, sem rotas privadas, sessão, credenciais, conexão ao PostgreSQL, volumes ou rede da aplicação. Manter a faixa e a marca nos relatórios. Se forem indispensáveis cálculos dinâmicos, extrair um serviço mínimo independente, com somente o gerador, o catálogo público e o motor puro, rede dedicada e limites de recurso. Testar que não acessa dados reais e que a rota de demonstração continua indisponível na aplicação de produção. Nenhuma dessas opções foi publicada.

## Conferência prévia, sem publicar

1. Execute o [roteiro isolado](../docs/TESTES.md), inclusive a recriação de contêineres com o volume de teste. Antes de uma atualização futura, valide backup e restauração em ambiente separado.
2. Separe as credenciais por ambiente. O setup preserva o arquivo `.env` existente. Não envie esse arquivo, chaves, dependências locais, downloads ou registros de teste. A mudança de uma variável do Compose não troca a senha já gravada no PostgreSQL.
3. Para Caddy, configure localmente `DOMAIN` com o nome do host e `APP_ORIGIN` com a origem HTTPS correspondente, sem barra final. Mantenha `HERA_TEST` desativado. O SMTP é opcional. Sem ele a recuperação por e-mail fica indisponível.
4. Valide a composição de produção com `docker compose -f compose.yaml -f compose.production.yaml config --quiet`. Os arquivos explícitos excluem o override de desenvolvimento com recarga automática e portas locais. A opção silenciosa evita imprimir os valores interpolados.
5. Na futura homologação autorizada, verifique separadamente `/healthz`, `/api/health` e `/api/health/db`. Confira a origem HTTPS, o cookie Secure, os arquivos do OCR e a geração do PDF. O comando `npm run verificar -- URL` compara os arquivos com a cópia local. Atualize a apresentação e o QR code apenas após homologar o endereço final.
6. Após a hospedagem, execute os [casos manuais pendentes do Vision](../qa/docs/casos_de_teste_ocr.md#homologação-manual-após-a-hospedagem-na-vps) em ambiente isolado com HTTPS e dados sintéticos. Inclua a câmera física, os seletores do iPhone e o Safari em iOS e macOS.

Preserve os volumes de dados e certificados. Em caso de falha de migration, investigue o estado do banco e o histórico aplicado antes de prosseguir. Não redefina o banco nem edite migrations já aplicadas.
