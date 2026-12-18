# Preparação da HERA para a VPS NVMe 2 da HostGator

A entrega é futura. A [validação local em Docker](../docs/DOCKER-ARCH.md) incluiu a imagem final do backend e o Caddy com certificado local. Ainda falta identificar o painel, o sistema operacional, os serviços e as portas disponíveis na VPS e homologar o HTTPS do domínio. Nenhuma mudança de DNS ou de servidor faz parte da validação local.

## Arquitetura da entrega

| Serviço | Configuração |
| --- | --- |
| Interface | O `Dockerfile` da raiz serve `public/` na porta interna 3000, responde a `/healthz` e encaminha `/api/` ao backend. |
| Backend | O `backend/Dockerfile` compila TypeScript. A imagem final aplica as migrations versionadas antes de iniciar o Fastify na porta interna 4000. |
| PostgreSQL | O volume `pgdata` guarda os dados. O script `infrastructure/init.sh` prepara o usuário da aplicação na primeira inicialização de um banco vazio. |
| Caddy | O arquivo de produção acrescenta o proxy com HTTPS e volumes de certificados e configuração. Apenas o proxy publica 80 e 443. |

O envio avulso de `public/` deixaria a aplicação sem a API e o banco necessários para contas e registros. Se houver EasyPanel, cPanel ou outro proxy, identifique a rede e os serviços já existentes antes de escolher a configuração. Evite dois proxies disputando as portas públicas.

## Conferência prévia, sem publicar

1. Execute o [roteiro isolado](../docs/TESTES.md), inclusive a recriação de contêineres com o volume de teste. Antes de uma atualização futura, valide backup e restauração em ambiente separado.
2. Separe as credenciais por ambiente. O setup preserva o arquivo `.env` existente. Não envie esse arquivo, chaves, dependências locais, downloads ou registros de teste. A mudança de uma variável do Compose não troca a senha já gravada no PostgreSQL.
3. Para Caddy, configure localmente `DOMAIN` com o nome do host e `APP_ORIGIN` com a origem HTTPS correspondente, sem barra final. Mantenha `HERA_TEST` desativado. O SMTP é opcional. Sem ele a recuperação por e-mail fica indisponível.
4. Valide a composição de produção com `docker compose -f compose.yaml -f compose.production.yaml config --quiet`. Os arquivos explícitos excluem o override de desenvolvimento com recarga automática e portas locais. A opção silenciosa evita imprimir os valores interpolados.
5. Na futura homologação autorizada, verifique separadamente `/healthz`, `/api/health` e `/api/health/db`. Confira a origem HTTPS, o cookie Secure, os arquivos do OCR e a geração do PDF. O comando `npm run verificar -- URL` compara os arquivos com a cópia local. Atualize a apresentação e o QR code apenas após homologar o endereço final.
6. Após a hospedagem, execute os [casos manuais pendentes do Vision](../qa/docs/casos_de_teste_ocr.md#homologação-manual-após-a-hospedagem-na-vps) em ambiente isolado com HTTPS e dados sintéticos. Inclua a câmera física, os seletores do iPhone e o Safari em iOS e macOS.

Preserve os volumes de dados e certificados. Em caso de falha de migration, investigue o estado do banco e o histórico aplicado antes de prosseguir. Não redefina o banco nem edite migrations já aplicadas.
