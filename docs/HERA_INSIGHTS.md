# HERA Insights · Observatório

O acesso normal em [localhost:3000](http://localhost:3000/) usa a sessão de uma conta previamente autorizada com papel MANAGER ou ADMIN. O cadastro público aceita apenas titular e acompanhante. A edição de perfil não altera o papel. O estado de gestão contém somente o papel. O servidor restringe gestão às consultas de agregados e operações da própria conta, inclusive se uma conta antiga tiver registros pessoais.

## Demonstração local

A [demonstração](http://localhost:3000/#demo) é opcional, somente leitura e não depende do Ollama. Em uma instalação existente, antes da primeira atualização confira o backup e a migration descritos em [implementação](IMPLEMENTACAO.md). Para iniciar a pilha local de demonstração em uma instalação já preparada, execute na raiz.

```sh
docker compose -f compose.yaml -f compose.override.yaml -f compose.demo.yaml up -d --build --wait
```

Em máquinas com a integração local da IA já configurada, inclua também `-f compose.ai.yaml` antes de `up` para mantê-la. Para voltar ao desenvolvimento sem demonstração, repita o comando omitindo `-f compose.demo.yaml`. O acesso pelo fragmento #demo muda a tela. A liberação da rota depende de HERA_DEMO=1 e ambiente diferente de produção. Sem a opção, a rota responde 404.

A semente 707, a data local e o catálogo fixam a geração para reprodução. O primeiro acesso do dia gera 10.000 participantes, com decisões variadas, idade em faixas, fase, sintomas, pedidos, encaminhamentos, desfechos, barreiras e respostas mensais. Há 12 meses de atividade possível e até três códigos de município por UF. A distribuição é artificial e não serve para comparação de políticas públicas. A massa fica em memória do processo, sem pessoas, senhas ou gravações no PostgreSQL. A rota não lê sessão nem registros privados. O catálogo do CNES e a malha geográfica são públicos também na demonstração. A faixa persistente de demonstração e as exportações identificam a origem sintética.

## Arquitetura e fontes

- `contributions.ts` trata decisões e questionários. `observatory.ts` valida sessão, papel e filtros, registra o acesso real e consulta agregados agrupados por titular em uma única instrução SQL parametrizada. Os dados dessa etapa intermediária ficam no servidor. A consulta restringe datas e finalidades, converte categorias em índices e calcula a idade em faixas sem devolver nascimento. O motor `indicator-engine.ts` aplica a mesma [metodologia](METODOLOGIA_INDICADORES.md) sobre essa projeção e sobre a massa independente de `insights-demo.ts`.
- O servidor mantém em memória apenas o índice público e a população artificial diária. A próxima consulta privada refaz o cálculo. Respostas usam no-store. Os limites por minuto por IP são 40 para a rota privada e 60 para a demonstração. O código de gestão recebe somente agregados protegidos e referências públicas. Um resultado nulo não informa o motivo da supressão.
- `gestao.js` e `insights.css` preservam o cliente clássico. As dez seções usam mês e território compartilhados. A tabela territorial mostra dez linhas por página. Para trocar de município sem nova busca de nomes, o servidor entrega a lista pública da UF e seus indicadores já protegidos. A consulta por cidade das três localidades originais fica separada em Relatórios.
- A [malha de UFs de 2025 do IBGE](https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_municipais/municipio_2025/Brasil/) foi reduzida para caminhos SVG locais em `public/uf-ibge.json`. A HERA simplifica contornos e omite detalhes pequenos. O resultado serve para navegação visual, sem precisão para delimitação territorial, localização ou medição. Consulte a [publicação do IBGE](https://www.ibge.gov.br/geociencias/organizacao-do-territorio/estrutura-territorial/15774-malhas). O mapa de UFs permite clique, Enter e espaço. Municípios usam lista e tabela, sem coordenadas de pacientes.
- O [recorte CNES de HERA Localiza](HERA_SUS.md) tem 49.005 estabelecimentos em 5.517 dos 5.571 códigos do índice de 18/12/2026. Uma contagem pública zero indica ausência no recorte. Pode haver serviços fora dele. O índice local é derivado do pacote por município, conferido contra o total e associado à data do catálogo.

Para reproduzir os arquivos públicos, execute os comandos abaixo após obter o [arquivo oficial das UFs](https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_municipais/municipio_2025/Brasil/BR_UF_2025.zip). O SHA-256 da entrada usada foi `cdbbf05f79153802cbfa74d0c29814cd76a9c0b925aea910c9f04dffc28e6167`.

```sh
python3 scripts/insights-map.py BR_UF_2025.zip
node scripts/insights-cnes.mjs
```

## Leitura e limites operacionais

Selecione o período, o estado e, se desejar, o município. Abra o mapa para trocar de indicador. Selecione uma barra de evolução para consultar outro mês. As barras de categorias abrem as contagens e bases de pessoas. Nos relatórios, o CSV inclui dados das categorias, o PDF traz os indicadores executivos e o PNG representa a série escolhida. Antes de baixar, a tela solicita novos agregados. Não há envio de arquivos a terceiros.

A consulta atual agrupa até seis meses no PostgreSQL e calcula as distribuições no processo Fastify. Não há cache persistente, pré-agregação ou teste de carga concorrente em produção. O [benchmark](../qa/docs/desempenho_hera_insights.md) separa cálculo, HTTP, integração e carregamento. A proteção estatística tem riscos residuais e precisa de revisão antes de qualquer uso institucional.
