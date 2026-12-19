# HERA AI

O HERA AI ajuda a revisar dados do diário e exames confirmados do Vision. A geração é opcional e local, com Qwen3 4B no Ollama. O Care mantém as análises e o resumo por regras mesmo quando a IA está desligada. Use somente dados sintéticos em ambiente de teste isolado.

## Como usar

Em **Início → HERA Care → Ver análise completa**, ajuste o período e localize **HERA AI**.

| Objetivo | Conteúdo |
| --- | --- |
| Gerar meu resumo | Frequências, dias com registros, detalhes escolhidos e resultados com datas e unidades. |
| Preparar minha consulta | Resumo, registros de origem e perguntas abertas sobre os assuntos selecionados. |
| Entender meus registros | Explicações de contagens, pares no mesmo dia, médias e comparações entre resultados compatíveis. |

1. Marque episódios e exames individualmente. Dor, duração e impacto são opcionais e aplicam-se aos episódios marcados.
2. Selecione **Conferir seleção**. Confira as referências e as contagens que serão processadas. Nenhuma caixa começa marcada.
3. Para prosseguir, autorize a geração e pressione o botão do objetivo. Alterar a seleção descarta a prévia e o aceite. É possível cancelar durante a espera ou desmarcar a autorização.
4. Confira a origem, revise e edite. **Levar ao Passaporte** abre uma segunda revisão. Só **Baixar PDF** cria o arquivo no dispositivo. Alterar a seleção ou sair descarta o rascunho. O arquivo baixado fica sob controle de quem o salvou.

O modelo varia a redação dentro de uma gramática restrita. Pode produzir frases repetidas. Não há conversa aberta, classificação de risco, diagnóstico, prescrição, avaliação de urgência, interpretação clínica de exames ou alteração dos alertas da HERA. Não há geração para acompanhantes ou gestão.

## Instalação no Arch Linux

Na máquina avaliada, a RTX 3070 Mobile tem 8 GiB de VRAM e o driver é 620.85.02. Há 16 GB de RAM nominal. Docker 29.10.2 e Compose 5.8.1 funcionam. O NVIDIA Container Toolkit não está instalado e o Docker usa runc. Foi escolhido o Ollama nativo no perfil do usuário para acessar a GPU sem instalar um runtime no Docker, modificar drivers, reiniciar o daemon ou usar sudo. O complemento Compose habilita apenas o cliente do backend. Não há contêiner de inferência.

O host de desenvolvimento já tem o binário e o modelo. Para preparar outra máquina Linux x86-64 com systemd de usuário, use o pacote Linux amd64 do Ollama v0.40.24 com as bibliotecas CUDA. Obtenha o arquivo da distribuição oficial e verifique sua integridade antes de extrair. Para um arquivo local `ollama-linux-amd64.tar.zst` contendo `bin/` e `lib/`, use os comandos abaixo em um diretório de instalação novo. Reserve espaço também para o arquivo compactado. A instalação medida ocupa 4.974 MiB com o modelo.

```sh
df -h "$HOME"
nvidia-smi
umask 077
base="$HOME/.local/share/hera-ai"
mkdir -p "$base/v0.40.24"
tar --zstd -xf ollama-linux-amd64.tar.zst -C "$base/v0.40.24"
test -x "$base/v0.40.24/bin/ollama"
bash scripts/ollama-local.sh pull
bash scripts/ollama-local.sh status
```

Execute os scripts na raiz do repositório. `pull` inicia o serviço, confere se há mais de 5 bilhões de bytes disponíveis e solicita apenas `qwen3:4b`. É o único passo do script que baixa pesos. O diretório persistente é `~/.local/share/hera-ai/models`. O binário, as chaves locais do serviço e os pesos ficam fora do projeto. Não compartilhe a pasta.

## Inicialização e parada

Com o projeto preparado conforme o [README](../README.md), use estes comandos no terminal de desenvolvimento, sem variáveis do projeto de testes.

```sh
bash scripts/ollama-local.sh start
docker compose -f compose.yaml -f compose.override.yaml -f compose.ai.yaml up -d --build --wait
curl -fsS http://localhost:3000/healthz
curl -fsS http://localhost:3000/api/health/db
npm run verificar
```

O serviço de usuário e o proxy são transitórios. Após reiniciar a máquina, use `bash scripts/ollama-local.sh start`. Com o backend já configurado, não é preciso recriá-lo para recuperar o socket. O servidor pode estar disponível sem pesos na VRAM. Confira com `bash scripts/ollama-local.sh status` logo após gerar. Se o modelo expirar por inatividade, a próxima geração o recarrega.

Para desligar apenas a inferência, use `bash scripts/ollama-local.sh stop`. Para iniciar a aplicação sem montar o socket, use `docker compose up -d --wait` com a configuração padrão. A versão sem Docker requer `CARE_LOCAL_AI=true` e `HERA_OLLAMA_SOCKET="$HOME/.local/share/hera-ai/run/ollama.sock"` no processo do backend.

| Configuração | Comportamento |
| --- | --- |
| `CARE_LOCAL_AI` | Desligada por padrão. O complemento `compose.ai.yaml` ativa o adaptador. |
| `HERA_OLLAMA_SOCKET` | Caminho Unix absoluto. No contêiner, `/run/hera-ai/ollama.sock`. Sem caminho compatível, usa regras. |
| `HERA_OLLAMA_MODEL` | Somente `qwen3:4b`. Outro valor desabilita o adaptador. |
| `HERA_AI_TIMEOUT_MS` | 45.000 ms por padrão. Aceita inteiros de 1 a 60.000. A consulta de disponibilidade usa 1.500 ms. |
| Serviço nativo | `OLLAMA_NO_CLOUD=1`, contexto 4.096, um modelo carregado, uma geração paralela, fila do Ollama limitada a uma. |
| Requisição do adaptador | `think: false`, sem streaming ou ferramentas, até 512 tokens de saída, temperatura 0,35 e retenção do modelo por cinco minutos. |

A porta 11434 escuta somente em `127.0.0.1`. Processos locais ainda podem acessá-la. Não use em host compartilhado sem isolamento adicional. O proxy systemd expõe um socket 0600 em pasta privada, montada somente para leitura pelo backend. O usuário do contêiner deve ter o mesmo UID do proprietário do socket. Se a disponibilidade falhar, confira `id -u`, `docker compose exec -T backend id -u`, `ss -ltn 'sport = :11434'` e `systemctl --user is-active hera-ollama.service hera-ollama-proxy.socket`. Não abra a porta na rede nem torne o socket público.

## Arquitetura e privacidade

1. O script clássico [hera-ai.js](../public/hera-ai.js) chama apenas a [API da HERA](API.md#hera-ai). A prévia e a geração usam [ai-routes.ts](../backend/src/ai-routes.ts). O servidor autentica a titular e lê os relacionamentos da própria conta em transação Prisma. Usa datas civis de São Paulo e verifica a revisão. A prévia tem assinatura HMAC com chave aleatória em memória, válida por dez minutos. Reiniciar o backend exige refazer a prévia.
2. O [motor do Care](HERA_CARE.md#regras-de-cálculo) calcula os fatos. [ai-draft.ts](../backend/src/ai-draft.ts) prepara a gramática e a versão por regras. O modelo recebe o objetivo, as contagens e a estrutura de temas aplicáveis. Não recebe rótulos pessoais, relatos, notas, referências livres, identificadores, datas, valores de exames, fotos ou documentos. Esses campos não se transformam em instruções.
3. [ai.ts](../backend/src/ai.ts) admite uma geração por processo sem fila e até seis tentativas por minuto por titular. [ollama.ts](../backend/src/ollama.ts) usa HTTP via socket Unix sem redirecionamentos. O Ollama não tem conexão com o banco. A geração não registra corpos, conversas ou respostas. O serviço nativo descarta stdout e stderr. O benchmark arquiva apenas sua própria massa sintética.
4. O servidor limita o retorno a 64 KiB e confere modelo, término, ausência de ferramentas e estrutura JSON. A validação independente das frases exige as chaves previstas e os marcadores exatos. Só então a HERA substitui os marcadores pelos dados calculados, inclui registros e perguntas e identifica a origem. O texto editado posteriormente pela usuária não passa por validação factual.
5. Sem dados não há geração. Para explicar padrões, são necessários dois dias de diário, um par observado na mesma data ou resultados comparáveis. Dados insuficientes, indisponibilidade, limite interno, ocupação, timeout e saída inválida usam o resumo por regras. Cancelamento descarta o retorno. Falhas de sessão, seleção ou autorização e o limite HTTP impedem a operação. Nada é salvo na conta. Não há migration nova.

## Benchmark local de 19/12/2026

[Sete execuções e textos sintéticos](../qa/evidencias/hera-ai/benchmark-19.json) · [Ollama ps](../qa/evidencias/hera-ai/gpu.txt) · [script](../scripts/benchmark-ai.mjs) · [rodada anterior de 18/12](../qa/evidencias/hera-ai/benchmark.json)

| Medida | Resultado |
| --- | --- |
| Carregamento inicial reportado pelo Ollama | 2.993,15 ms |
| Primeira resposta completa, incluindo carga | 6.305,52 ms |
| Mediana das seis respostas seguintes | 4.048,34 ms |
| Mediana da taxa de geração, sete respostas | 61,58 tokens/s |
| RAM do serviço, inicial e pico amostrado | 461,52 e 3.349,86 MiB |
| VRAM total da placa, inicial e pico amostrado | 99 e 3.297 MiB |
| GPU, média e pico | 58,36% e 89% |
| CPU média do serviço | 99,95% de um núcleo |
| Disco por `du -sm` | 2.592 MiB no runtime e 2.382 MiB em modelos |
| Saúde do backend e banco em 3300 | Mediana de 2,38 ms antes e 3,53 ms durante a inferência. Máximo durante a inferência de 11,86 ms. |

O modelo Q4_K_M estava fora da VRAM no início. A leitura de `/api/ps` mostrou 3.175.004.241 bytes de 3.175.004.241 na GPU, com contexto 4.096. O indicador de 100% do Ollama descreve a alocação do modelo. A utilização foi amostrada separadamente pelo nvidia-smi. A RAM é a contabilizada pelo systemd, incluindo cache. Houve 15 consultas de referência e 92 durante as gerações. O tempo mede a chamada completa pelo socket, sem interface. O teste de saúde não mede vazão de usuários simultâneos.

Foram três resumos, duas preparações de consulta e duas explicações com a mesma massa. As sete respostas passaram na gramática e mantiveram os três registros em dois dias, a média de dor de 3/10, máxima de 6/10, duração média de 1,5 h, um dia com impacto e 4,5 mmol/L. O texto em português foi compreensível, com alguma repetição e perguntas semelhantes. A amostra pequena e a inserção determinística de fatos limitam a conclusão à fidelidade desse fluxo. Veja os [testes reproduzíveis](TESTES.md#qa-do-hera-ai).

## Possível uso futuro com a VPS

A configuração de produção permanece sem integração de inferência. Uma futura conexão privada precisaria de autorização específica, revisão de privacidade, autenticação mútua, restrição de rede e verificação de disponibilidade. A VPS deve continuar capaz de servir o Care sozinha. Nenhum túnel, endpoint externo, serviço pago ou alteração de DNS faz parte desta etapa.
