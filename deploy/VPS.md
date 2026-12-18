# Publicar a HERA na VPS HostGator

Escolha apenas um dos caminhos abaixo. A página no ChatGPT Sites não comprova hospedagem na VPS. Use um endereço próprio para esta entrega. A aplicação é estática e funciona na raiz de um domínio ou subdomínio.

## Antes de alterar qualquer serviço

Confirme no Portal do Cliente a VPS contratada, o painel, o sistema, o IP e a porta SSH. Não compartilhe senha, chave privada ou arquivo .env. Se o servidor já hospeda projetos, faça backup e separe uma pasta ou subdomínio vazio. Não reinstale o sistema nem pare serviços para liberar portas.

Para identificar o ambiente em um terminal Linux conectado à VPS, use os comandos de leitura abaixo.

```sh
cat /etc/os-release
docker --version
docker compose version
ss -ltn
```

Se não houver Docker, prefira o caminho com painel ou consulte https://docs.docker.com/engine/install/ para a distribuição correta. Não instale outro Docker por cima do EasyPanel.

## 1. EasyPanel

Se já tiver EasyPanel, crie um projeto HERA e uma aplicação. Use um repositório privado seu com o conteúdo da pasta HERA na raiz, incluindo Dockerfile, scripts e public. Conecte o repositório ao painel e selecione a construção por Dockerfile. A porta HTTP interna é 3000. O endereço para teste de saúde é /healthz. Publique pelo painel, associe o domínio ao serviço e confira o HTTPS. Se o painel fornecer URL temporária, use-a para o primeiro teste. Não inicie o Caddy do Compose junto com o proxy do painel.

## 2. cPanel ou servidor web já configurado

Crie um site separado com uma raiz vazia. Envie apenas o conteúdo de public/ para essa raiz, preservando ocr/ e os arquivos de licença. index.html deve estar diretamente na raiz do site. Não envie o ZIP inteiro à pasta pública. Habilite HTTPS no painel e confirme o tipo application/wasm para .wasm. Neste modo não há servidor Node nem rota /healthz. Verifique a página e os recursos conforme o teste final.

## 3. VPS Linux com Docker Compose e sem painel

Substitua USUARIO, IP e PORTA pelos valores fornecidos pela hospedagem. Confira a identidade do servidor no primeiro acesso. Em uma pasta acima de HERA, envie o projeto para um destino novo. Se o diretório já existir, escolha outro nome para não misturar versões.

```sh
scp -P PORTA -r HERA USUARIO@IP:hera-v1
ssh -p PORTA USUARIO@IP
cd ~/hera-v1
docker compose config
docker compose up -d --build hera
docker compose ps
curl -fsS http://127.0.0.1:3100/healthz
```

O retorno esperado é ok. Até aqui o serviço é interno. Sem domínio, teste de maneira privada em outro terminal do computador com `ssh -p PORTA -L 3100:127.0.0.1:3100 USUARIO@IP`. Abra http://127.0.0.1:3100 no computador. Esse túnel não fornece um link para a banca.

Se já existir um proxy, configure nele um novo host apontando para http://127.0.0.1:3100 a partir do próprio servidor. Se o proxy estiver em outro contêiner, use a rede interna apropriada em vez de localhost.

### Domínio e HTTPS com Caddy em uma VPS livre

Aponte o registro A de um subdomínio disponível para o IPv4 público da VPS. Se usar AAAA, confirme que o IPv6 também chega à mesma VPS. Aguarde o DNS. As portas TCP 80 e 443 devem estar disponíveis e acessíveis externamente. Confirme isso antes de iniciar o proxy. Não altere o acesso SSH.

Na pasta ~/hera-v1 crie um arquivo .env com uma única linha como `DOMAIN=hera.seudominio.com.br`, trocando pelo endereço verdadeiro, sem https:// ou barra. Não sobrescreva um arquivo já existente. Depois execute:

```sh
docker compose --profile https config
docker compose --profile https up -d --build
docker compose --profile https ps
docker compose logs --tail 40 caddy
```

Se houver falha de certificado, confira DNS, portas e os logs antes de tentar novamente. Para interromper apenas este projeto, use `docker compose --profile https stop` na pasta do projeto. Mantenha os volumes de certificados.

## Teste final para todos os caminhos

No computador, na pasta HERA, rode `npm run verificar -- https://hera.seudominio.com.br` com o endereço verdadeiro. Isso compara o conteúdo remoto ao local. Desative otimizações de terceiros que reescrevam arquivos se houver diferenças. Abra a URL pelo celular com Wi-Fi desligado e repita o roteiro do README. Confirme HTTPS, PDF e leitura do exemplo. Guarde o link e as evidências de publicação exigidas pelo regulamento. Atualize o QR code da apresentação para essa URL.

## Referências

- https://suporte.hostgator.com.br/hc/pt-br/articles/45911662214419
- https://suporte.hostgator.com.br/hc/pt-br/articles/44248997972371
- https://caddyserver.com/docs/automatic-https
