# HERA Além do Ciclo

Aplicação em português brasileiro para o Hackathon Tech Girls. A usuária registra seu diário, acompanha a jornada no SUS e escolhe o que levar no passaporte de saúde. A referência visual é a versão 4 do site, commit `63093691bd9632aa0494d1984105cf7a225b90aa`.

**Versão em avaliação. Use somente dados sintéticos em ambiente isolado.** As contas começam vazias. A HERA não realiza diagnóstico, triagem, agendamento no SUS nem sincronização com dispositivos.

## Preparação local

Na raiz do projeto, com Node.js 24, execute os comandos abaixo. No PowerShell com restrição de scripts, use `npm.cmd`.

```sh
npm ci
npm run setup
npm run build
npm test
npm run lint
npm run typecheck
```

O setup cria um arquivo local `.env` com senhas aleatórias e preserva um arquivo existente. Mantenha-o fora do Git e de `public/`. A instalação do Cypress pode precisar de bibliotecas gráficas do sistema.

### Com Docker Compose

Para desenvolvimento, `docker compose up -d --build --wait` combina `compose.yaml` e `compose.override.yaml`. O PostgreSQL 17 fica na rede interna com volume persistente. O backend aplica as migrations na inicialização. Use `docker compose ps` para conferir os serviços e `docker compose stop` para pará-los. Veja o [roteiro da pilha isolada](docs/TESTES.md#validação-em-docker) e os [resultados no Arch Linux](docs/DOCKER-ARCH.md).

### Com PostgreSQL local

Configure `DATABASE_URL` na sessão do terminal para um banco PostgreSQL 17 exclusivo da HERA, com permissão para aplicar migrations. O setup mantém a URL local comentada no modelo. Confira o destino antes de migrar.

```sh
npm run migrate
npm run dev
```

O modo de desenvolvimento inicia Fastify e o servidor da interface. Para usar o build compilado, execute `node dist/index.js` e `npm start` em terminais separados. Encerre com Ctrl+C.

## Acesso e documentação

Abra [localhost:3000](http://localhost:3000) com a origem padrão. O endereço deve coincidir com `APP_ORIGIN` para permitir gravações. O servidor da interface encaminha `/api/` ao backend na porta 4000. Em outro terminal, `npm run verificar` compara os arquivos servidos aos locais.

- [Testes e roteiro de demonstração](docs/TESTES.md)
- [API, permissões e limites](docs/API.md) e [Swagger local](http://localhost:3000/api/docs/)
- [Histórico da implementação](docs/IMPLEMENTACAO.md) e [referências visuais](docs/referencias/)
- [Preparação da futura VPS HostGator](deploy/VPS.md)

Os scripts clássicos são carregados na ordem de `public/index.html`. Mantenha as ilustrações, animações e o conteúdo de `public/ocr/`, inclusive suas licenças. O calendário usa `America/Sao_Paulo`. O [HERA Vision](docs/HERA_VISION.md) lê imagens e PDFs no navegador, com OCR em português e inglês. A usuária revisa e seleciona os resultados antes de salvar. A geração do passaporte também é local.

## HERA AI local

Em **Início → HERA Care → Ver análise completa → HERA AI**, escolha os registros e confira a prévia antes de autorizar cada geração. O resumo, a preparação da consulta e a explicação usam o Qwen3 4B local quando habilitado. O Care continua funcionando por regras sem o modelo.

Com o Ollama nativo e o modelo já instalados, execute os comandos abaixo após entrar no Arch Linux.

```sh
bash scripts/ollama-local.sh start
docker compose -f compose.yaml -f compose.override.yaml -f compose.ai.yaml up -d --wait
```

Consulte [instalação, privacidade e medições](docs/HERA_AI.md), [testes isolados](docs/TESTES.md#qa-do-hera-ai) e [casos CT-AI](qa/docs/casos_de_teste_hera_ai.md). O Compose padrão mantém a IA desativada.

## HERA SUS

Em **SUS**, abra uma jornada, registre etapas e consulte **Minha espera**. Os prazos vêm das datas que você informa. O HERA Localiza usa uma cópia local de dados públicos do CNES e do IBGE. A cobertura é parcial. Confirme acesso, referência e horários com a rede municipal. Não há conexão com filas oficiais ou necessidade de Ollama.

O catálogo já está em `backend/data/cnes.pack`. Faça backup verificável do PostgreSQL antes de atualizar uma instalação existente. A migration `202612190007_sus` é incremental. Consulte [arquitetura, fontes e atualização](docs/HERA_SUS.md), [API](docs/API.md#hera-sus) e [roteiro isolado](docs/TESTES.md#qa-do-hera-sus).

## Etapa 07 · HERA Insights e Barreiras

Abra o [observatório sintético](http://localhost:3000/#demo) na pilha local com a opção de demonstração. Para uma instalação existente, faça backup verificável antes da migration incremental `202612190008_observatorio`. Em ambiente preparado, use Node 24 e execute na raiz.

```sh
docker compose -f compose.yaml -f compose.override.yaml -f compose.demo.yaml up -d --build --wait
```

A demonstração calcula dados de 10.000 participantes sintéticas em memória e dispensa Ollama. Se já usa a IA local configurada, inclua também `-f compose.ai.yaml` antes de `up` para preservar o adaptador. A titular encontra as perguntas em **SUS** e as autorizações em **Perfil e configurações**. O painel real exige papel de gestão atribuído previamente.

Consulte [Insights](docs/HERA_INSIGHTS.md), [Barreiras](docs/HERA_BARREIRAS.md), [metodologia](docs/METODOLOGIA_INDICADORES.md), [roteiro de QA](docs/TESTES.md#etapa-07) e [evidências](qa/evidencias/hera-insights/).

## Etapa 10 · HERA Support e HERA Alerta

Versão local em [localhost:3000](http://localhost:3000). Em **Apoio**, crie convites com código, link ou QR, confira a identidade e escolha permissões por pessoa. Compartilhe somente dados fictícios. O painel reúne check-in, pedidos, tarefas, calendário SUS, preferências e cápsulas. **Preciso de ajuda** registra pedidos entre pessoas e não substitui os serviços de emergência.

Abra o laboratório separado com `npm run lab:support` e use [localhost:3300](http://localhost:3300) em perfis de navegador distintos. Para interromper sem remover o volume, use `npm run lab:support -- stop`.

O simulador exige os complementos locais de demonstração e treinamento, dois aceites e uma sessão temporária. Fica indisponível em produção. Não depende de Ollama. Consulte [operação da rede](docs/HERA_SUPPORT.md), [privacidade](docs/PRIVACIDADE_REDE_APOIO.md), [laboratório de alertas](docs/HERA_ALERTA.md), [roteiro da banca e QA](docs/TESTES.md#etapa-10) e [progresso](docs/PROGRESSO_ETAPA_10.md). Esta etapa não foi publicada.
## Etapa 11 · HERA Bloom

Acesse **Bloom** na navegação de titular em [desenvolvimento](http://localhost:3000). Cada entrega física pessoal declarada pode gerar uma planta virtual. Use somente dados de teste no protótipo. A migration aditiva 010 exige backup verificado antes de atualizar uma instalação existente.

Para apresentar, use `npm run lab:bloom` com [laboratório próprio](http://localhost:3400) e contas fictícias. A pilha de Support em 3300 permanece separada. Leia [manual e roteiro](docs/HERA_BLOOM.md), [motor](docs/HERA_GARDEN.md), [doações responsáveis](docs/DOACOES_RESPONSAVEIS.md) e [testes](docs/TESTES.md#etapa-11).

## HERA Devices · Etapa 12 local

Acesse **Dispositivos** pelos atalhos do Início. Cadastre aparelhos comuns, registre leituras manuais ou revise sugestões do OCR local. O histórico aceita CSV e um subconjunto da exportação do Saúde do iPhone. No início escolha quais indicadores exibir. Revise separadamente o que entra no Passaporte ou na rede de apoio.

Use apenas dados fictícios no protótipo. A demonstração de sensor requer `npm run lab:devices` e [localhost:3500](http://localhost:3500). A versão de desenvolvimento fica em [localhost:3000](http://localhost:3000). Consulte [funcionalidades e roteiros](docs/HERA_DEVICES.md), [visores](docs/HERA_VISION_DEVICES.md), [importação](docs/IMPORTACAO_SAUDE.md) e [progresso](docs/PROGRESSO_ETAPA_12.md).

## Etapa 13 · HERA Experience

A navegação da titular segue a Etapa 12, com **Início**, a aba da fase atual (**Ciclo**, por exemplo), **SUS**, **Exames** e **Bloom**. O Início reúne Passaporte, ciclo, atalhos, resumos e medições. O perfil oferece 12 temas e modos Completo e Essencial. **Ciclo → Sentimentos** abre o diário emocional privado. O mapa corporal fica em **Localização no corpo**, no formulário de sintomas.

A migration aditiva `202612200012_symptom_location` guarda regiões e frequência opcionais no episódio. Consulte [HERA Experience](docs/HERA_EXPERIENCE.md), [PWA](docs/PWA.md) e [QA local](docs/TESTES.md#etapa-13).
