# Etapa 08 · Preparação da infraestrutura da HERA

**Preparação concluída em 19/12/2026, antes da publicação.** Para o estado atual consulte a [Etapa 09](PROGRESSO_ETAPA_09.md). Base local em `feature/fullstack-implementation`, commit `b4d2a75`. A publicação requer autorização futura. Consulte os [procedimentos e a auditoria de produção](../deploy/VPS.md) antes de retomar.

## Diagnóstico e preparação

- Leitura prévia de AGENTS.md, deploy/VPS.md, compose.yaml, compose.production.yaml, compose.demo.yaml e deploy/Caddyfile. Árvore limpa no início.
- Conexão SSH confirmada na porta 22022 pelo agente existente e pela identidade já conhecida do servidor. O cliente foi instruído a rejeitar chaves de host desconhecidas ou alteradas. Não há chaves ou endereços neste registro.
- Ubuntu 22.04.5 LTS, amd64, KVM, 1 vCPU, 1,9 GiB de RAM, aproximadamente 1,5 GiB disponíveis e 42 GiB livres na raiz ext4. SSH e Fail2ban ativos. DNS local em loopback. UFW inativo, sem regras de usuário, sem Docker e sem swap.
- Backup privado das configurações anteriores de montagem, UFW e fontes e chaveiros APT, acompanhado de manifesto SHA-256 conferido. Nenhum arquivo existente de configuração do Docker.
- Diretórios criados em /opt/hera com proprietário root, modo 0750 na raiz e em releases e 0700 em backups. Nenhuma versão da aplicação ou base local transferida.
- /swapfile com 2 GiB, root, 0600 e uma única entrada em /etc/fstab. O kernel e a unidade swapfile.swap reconheceram a ativação. O verificador de montagens apontou apenas o uso de arquivo regular. Não houve reinicialização.
- Repositório oficial Docker para Jammy em amd64 com chave pública conferida e restrita à fonte. A simulação indicou cinco instalações sem remoção ou atualização de outros pacotes.

## Validação final na VPS

- Docker Engine e CLI 29.10.2, containerd 2.4.3, Buildx 0.39.1 e Compose 5.8.1 instalados. Docker e containerd ativos e habilitados na inicialização. Conferidos `docker version`, `docker compose version`, `docker info` e a execução isolada de `hello-world`. Ficou somente a imagem de teste, com zero contêineres e zero volumes.
- Rotação padrão `json-file` configurada em até três arquivos de 10 MiB por contêiner. Configuração aprovada por `dockerd --validate`. Sem teste de saturação.
- UFW ativo em IPv4 e IPv6. Entrada e encaminhamento negados por padrão, saída permitida. Liberadas, antes da ativação, as portas TCP 22022, 80 e 443. A primeira sessão SSH permaneceu aberta durante a validação de uma segunda conexão independente. Repetimos o teste após habilitar o serviço UFW na inicialização. Reversões temporárias canceladas e ausência de temporizadores confirmada.
- SSH e Fail2ban ativos. Somente SSH em escuta externa. Portas HTTP e HTTPS livres. PostgreSQL, backend, frontend e Ollama sem exposição.
- Última leitura com 1.358 MiB disponíveis de 1.967 MiB de RAM, 2 GiB de swap ativa sem uso e 38,99 GiB de disco livres. Persistência conferida pela configuração e pelas unidades do systemd. A verificação após reinicialização fica para uma manutenção autorizada.

## Auditoria local

- Composição de produção validada com variáveis sintéticas, sem carregar o ambiente de desenvolvimento. Somente Caddy publica 80 e 443 TCP. PostgreSQL restrito à rede interna. Preservar os volumes `pgdata`, `certificates` e `config`. Conferir a lista de portas de cada release porque o Docker pode contornar o UFW.
- Definir `DOMAIN`, `APP_ORIGIN`, `POSTGRES_PASSWORD` e `APP_DB_PASSWORD` antes da primeira partida. O Compose aceita a ausência de `APP_ORIGIN`. Nesse caso o backend pode aplicar migrations antes de recusar a origem de desenvolvimento. Usar a origem HTTPS exata, sem barra final. Para recuperação por e-mail, configurar também `SMTP_URL` e `MAIL_FROM`.
- Orçamento estimado de 650 a 1.100 MiB para os serviços sem IA. A margem para picos é pequena e a carga real ainda não foi medida. Preferir imagens versionadas compiladas localmente para `linux/amd64`.
- Proteções do HERA Insights mantidas. Para uma demonstração pública futura, preparar agregados exclusivamente sintéticos em origem separada, somente leitura, sem sessão, rede, banco ou volumes da produção.

## Retomada de 19/12/2026 à noite

- O registro remoto de 18h04 (São Paulo) confirma a segunda conexão independente em 22022, o cancelamento da reversão do UFW e a validação do manifesto de backup. Os valores de recursos acima são dessa leitura.
- Às 22h22, a VPS respondeu na porta 22022 com a identidade conhecida. O agente SSH usado à tarde estava indisponível e a autenticação em modo não interativo foi recusada. Nenhuma configuração remota foi alterada. Falta revalidar o estado atual e a segunda conexão após recuperar o agente local.
- Repetida a conferência local com Compose 5.8.1, ambiente sintético e sem iniciar serviços. Foram confirmados os quatro serviços, as redes, os volumes, a dependência de serviços saudáveis e a publicação exclusiva de 80/TCP e 443/TCP pelo Caddy. Em testes separados, a ausência de cada uma das três variáveis exigidas pelo Compose impediu a validação. A ausência de `APP_ORIGIN` manteve a origem local.

## Ponto de retomada

1. Revalidar a infraestrutura com os comandos de leitura do guia. Não repetir o provisionamento. Conferir a versão escolhida para publicação, testar imagens e ensaiar backup e restauração em ambiente isolado. Definir retenção e cópia criptografada fora da VPS.
2. Após autorização de publicação, conferir portas na hospedagem, DNS e domínio. Preparar segredos exclusivos de produção, validar a composição e a origem antes das migrations e conferir as somas das imagens transferidas.
3. Na homologação, verificar HTTPS, cookie seguro, `/healthz`, `/api/health` e `/api/health/db`. Medir memória, CPU, swap e latência. Testar a indisponibilidade da demonstração no backend real.

Nenhuma alteração no sistema operacional do notebook, no SSH ou no DNS. Não houve reinicialização, transferência de banco ou de `.env`, publicação, commit ou push.
