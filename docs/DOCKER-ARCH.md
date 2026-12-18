# Docker no Arch Linux · 18/12/2026

Branch `feature/fullstack-implementation`. O Docker voltou a funcionar após a reinicialização. A validação local da HERA foi concluída.

## Diagnóstico antes de reiniciar

O log do pacman confirma a atualização de `linux` de 7.2.4 para 7.3.9 e a geração do initramfs. O kernel em execução ainda era `7.2.4-arch1-2`. Havia apenas `7.3.9-arch1-1` em `/usr/lib/modules`. A comparação binária de `/boot/vmlinuz-linux` com a imagem instalada passou. O initramfs contém os módulos da nova versão e as entradas Linux do GRUB consultadas apontam para esses arquivos.

Nenhum dos cinco módulos estava carregado. Para `overlay`, `bridge`, `br_netfilter`, `nf_tables` e `nf_nat`, `modprobe --dry-run` indicou ausência no kernel ativo e `modinfo` confirmou a versão 7.3.9 nos módulos instalados.

- O containerd 2.4.3 estava ativo apesar da falha ao carregar `overlay`.
- A rede do host tinha rota padrão e não havia ponte `docker0`. O encaminhamento IPv4 estava em 0. O journal mostrou falha do nftables e do iptables 1.8.13 com backend `nf_tables` ao criar a cadeia NAT `DOCKER`. O daemon abortou durante a inicialização da ponte. Após tentativas repetidas, o systemd bloqueou novas partidas do serviço e do socket.
- O Docker estava habilitado para iniciar com o sistema. O cliente 29.10.2, Compose 5.8.1 e Buildx 0.39.1 responderam. Ainda não era possível consultar o servidor.
- O socket pertence a `root:docker` com modo `0660`. A conta local estava fora desse grupo. Tanto `docker info` quanto `docker run --rm hello-world` falharam por falta de permissão. Esse problema de acesso é independente da falha do daemon.

## Verificação após reiniciar

O kernel ativo e os cinco módulos passaram a usar `7.3.9-arch1-1`. A sessão local inclui o grupo `docker`. O containerd, o socket e o serviço do Docker estão ativos. Cliente e servidor responderam com a versão 29.10.2, usando `overlayfs`. O Compose 5.8.1 e o Buildx 0.39.1 responderam. O contêiner `hello-world` executou sem sudo.

Para conferir de novo no host, execute os comandos abaixo.

```sh
uname -r
ls /usr/lib/modules
id -nG
for modulo in overlay bridge br_netfilter nf_tables nf_nat; do
  modinfo -F vermagic "$modulo"
done
systemctl is-active containerd.service docker.socket docker.service
docker version
docker compose version
docker buildx version
docker info --format '{{.ServerVersion}} {{.Driver}}'
docker run --rm hello-world
```

Se o serviço voltar a falhar, consulte `journalctl -b -u docker.service -u docker.socket -u containerd.service -n 80 --no-pager`. Confira as permissões da sessão separadamente. O [grupo docker concede privilégios equivalentes aos de root](https://docs.docker.com/engine/install/linux-postinstall/).

## HERA verificada sem o daemon

Nesta execução, com Node 24.19.0 e PostgreSQL 17.10 temporário em loopback, foram usados apenas dados sintéticos no banco separado `hera_test`, com SMTP vazio e `HERA_TEST=1`.

| Verificação | Resultado |
| --- | --- |
| Dependências e build | `npm ci` pelo cache, setup preservando o arquivo local, build, lint e typecheck passaram. |
| Testes | 2 de servidor, 4 unitários e 9 de integração passaram. O aviso de depreciação do driver pg documentado em IMPLEMENTACAO.md permanece. |
| Migrations | 3 aplicadas em banco vazio. A segunda execução não encontrou pendências. |
| Frontend e API | `/healthz`, `/api/health` e `/api/health/db` responderam. A consulta ao banco também passou pelo proxy do frontend. Os 14 arquivos e o MIME do WASM foram verificados. |
| Cypress | 2 cenários passaram no Electron, incluindo 360 e 390 px e as quatro paletas. |
| Persistência local | Reinício do PostgreSQL confirmado pela troca de PID. Sessão e registro preservados, inclusive após novo login. Serviços temporários encerrados. |
| Compose | `config --quiet` passou para desenvolvimento e `hera-test`. A configuração resolvida separa `hera-test_pgdata`, mantém o banco interno e publica 3000 e 4000 apenas no loopback. |

## HERA verificada em Docker

O [roteiro de Docker](TESTES.md#validação-em-docker) foi executado com dados sintéticos, SMTP desativado e volume exclusivo `hera-test_pgdata`. As verificações de dependências, build, servidor, unidades, lint e tipos também passaram após reiniciar o host.

| Verificação | Resultado |
| --- | --- |
| Inicialização | As imagens foram construídas. O PostgreSQL 17.12 iniciou com o banco `hera` pertencente ao papel `hera`. As três migrations foram aplicadas. Os três serviços ficaram saudáveis. |
| Integrações | Os nove testes passaram no banco separado `hera_test` da mesma pilha de testes. Permanece o aviso de depreciação de consultas simultâneas do driver `pg`. |
| API e arquivos | As rotas de saúde responderam diretamente e pelo proxy. O marcador de teste estava presente na resposta do banco. Os 14 arquivos e o MIME do WASM passaram na conferência. |
| Cypress | Os dois cenários passaram no Electron em 360 e 390 px, incluindo as quatro paletas e a revogação do compartilhamento. |
| Persistência | Após reinício e recriação, o PostgreSQL usou o mesmo volume. A sessão continuou válida e o registro permaneceu após novo login. O Prisma confirmou o esquema atualizado. Os dois bancos de teste terminaram sem contas. |

Em uma pilha temporária separada, a imagem final do backend iniciou com `NODE_ENV=production`. O teste usou redes internas, armazenamento em memória e nenhuma porta publicada. Com a autoridade certificadora local do Caddy, as requisições HTTPS a `/`, `/healthz`, `/api/health`, `/api/health/db` e ao WASM retornaram 200. O banco respondeu sem o marcador de teste. A pilha temporária foi encerrada. A homologação do domínio e dos certificados públicos continua pendente.

### Encerramento dos serviços

Na primeira parada, o backend de desenvolvimento demorou dez segundos e saiu com código 137, sem indicação de falta de memória. O comando de desenvolvimento em `backend/Dockerfile` agora usa `exec node --watch` após as migrations para o Node receber diretamente o sinal de parada. O teste de persistência passou novamente. Ao parar `hera-test`, os três contêineres saíram com código zero. O volume foi preservado.

## Desenvolvimento local

Com os testes concluídos e a pilha de testes parada, abra uma sessão normal na raiz do projeto e inicie o desenvolvimento.

```sh
HERA_TEST=0 docker compose -p hera up -d --build --wait
docker compose -p hera ps
curl -fsS http://localhost:3000/healthz
curl -fsS http://localhost:3000/api/health/db
```

Confirme que a resposta do banco é `{"ok":true}` sem o marcador de teste. Acesse <http://localhost:3000>. Para parar os serviços mantendo o volume `hera_pgdata`, use `docker compose -p hera stop`.
