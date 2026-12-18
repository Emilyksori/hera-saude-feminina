# HERA Vision

O Vision lê documentos sintéticos no dispositivo. A usuária compara as sugestões com o laudo e decide quais dados guardar na própria conta. Uma leitura não fornece diagnóstico, classificação de risco ou recomendação clínica.

## Como experimentar

1. Use uma instalação isolada seguindo [TESTES.md](TESTES.md#qa-do-hera-vision). Entre na conta de teste e abra **Exames → Escanear documento**.
2. Fotografe uma folha ou escolha imagens e PDFs do mesmo laudo em ordem. Para um exemplo reproduzível, importe [o laudo sintético de duas páginas](../qa/fixtures/laudo.pdf).
3. Abra a prévia de cada página. Se a orientação estiver invertida, use **Girar fotos 90° e ler de novo** antes de editar. Essa ação reinicia a leitura. Se a página estiver ilegível, tente outra foto ou use o cadastro manual.
4. Confira o título, a data do documento, as datas de coleta e liberação e o laboratório. Revise cada linha desejada em **Incluir resultado**. Confira o separador decimal, a unidade e a referência impressa. Preencha dados ausentes somente se constarem do laudo. Adicione ou remova linhas conforme necessário.
5. Escolha se deseja manter o texto integral e, quando houver uma só página, a imagem. Confirme a revisão e use **Salvar na linha do tempo**. A alteração posterior de um campo antes de salvar exige nova confirmação.
6. Acesse **Início** ou **Exames** para consultar a evolução. Selecione uma medição para editar, excluir ou abrir o documento de origem. Em **Preparar consulta**, marque individualmente os itens a incluir na prévia e no PDF.

## Leitura e limites

| Etapa | Comportamento |
| --- | --- |
| Entrada | JPG/JPEG, PNG, WEBP e PDF. Confere extensão, MIME quando disponível, assinatura e decodificação. Até 12 MB decimais somados, 8 páginas e 60 mil caracteres por importação. Imagens de 32 pixels ou mais em cada dimensão e até 48 megapixels. Divida leituras acima de 150 candidatos. |
| Imagens | O navegador respeita a orientação EXIF. A projeção de linhas estima a inclinação de −12° a +12°, inclusive na orientação perpendicular. O leitor reduz ruído, calcula luminância e ajusta contraste. Para fundo escuro ou contraste baixo, calcula o limiar por vizinhança. A prévia preserva a imagem em cores após alinhamento. |
| PDF | PDF.js renderiza as páginas sequencialmente e reúne fragmentos de texto por linha. Se a página não tiver texto alfabético utilizável, a imagem renderizada segue para o OCR. Um PDF protegido exige outra cópia sem senha. O arquivo não é enviado a um conversor. |
| OCR | Tesseract.js usa os modelos locais por+eng. O progresso indica a etapa da leitura. Contraste baixo, falta de texto ou confiança de página baixa ou ausente geram alerta. Não há porcentagem de precisão por marcador. O reconhecimento tem limite de 60 segundos por página. |
| Extração | O parser lê rótulos, siglas, valores e unidades, descartando históricos e faixas identificados pelos cabeçalhos. Mantém o contexto de histórico ou referências entre páginas até encontrar uma nova seção. Procura referências na mesma linha ou na linha seguinte. Datas usam o calendário de São Paulo. A data do documento sugere a data rotulada, depois a da coleta ou a da liberação. A data individual pode ser corrigida antes de salvar. |
| Gráficos | Só usam registros confirmados. As séries distinguem marcador e unidade literal. São 30 dias incluindo hoje, 3, 6 ou 12 meses de calendário e todo o histórico. Os pontos correspondem a datas reais, sem preenchimento de lacunas. A lista indica origem, data, valor, unidade e a referência fornecida, quando houver. |

O vocabulário inicial inclui glicose, hemoglobina glicada, colesterol total, HDL, LDL, triglicerídeos, hemoglobina, hematócrito, leucócitos, plaquetas, ferritina, ferro, vitamina D, vitamina B12, TSH, T4 livre, estradiol, progesterona, FSH, LH, creatinina e ureia. Outros nomes seguidos de valor e unidade reconhecível podem aparecer como incertos.

O reconhecimento usa regras por linha. Tabelas complexas, manuscritos, fotos de cabeça para baixo e páginas que misturam texto selecionável e exames em imagem podem exigir correção manual. Em particular, um cabeçalho textual pode encobrir uma tabela digitalizada. Um resultado com desigualdade, sinal negativo, notação científica ou somente texto deve permanecer no texto revisado se não for representável como valor numérico. Não retire qualificadores para forçar sua inclusão no gráfico. O gráfico interpreta ponto ou vírgula como separador decimal. Em contagens com separador de milhar, confirme o valor no laudo e digite os algarismos sem agrupamento. Nenhuma unidade é convertida.

## Armazenamento e privacidade

- Os candidatos começam desmarcados. O disparo de um processamento ou a abertura de prévia não salva registros. A usuária pode escolher somente o texto do laudo ou apenas alguns resultados com os metadados do documento. Os resultados corrigidos preservam valor e unidade de leitura. Um alerta permite revisar possíveis duplicidades antes de confirmar.
- Guardar o texto integral ou a cópia visual pode incluir informações das linhas que ficaram desmarcadas. Documentos sem candidatos usam o fluxo de texto revisado. O texto original fica junto da versão revisada quando autorizado e diferente. A cópia visual é uma prévia JPEG opcional com URL de dados de até dois milhões de caracteres. O PDF original não fica no banco.
- O servidor usa sessão, revisão de estado e uma transação PostgreSQL. As migrations 004 e 005 acrescentam colunas opcionais em `Result`. Os documentos permanecem em `Journal`. A exclusão do documento remove seu anexo e desvincula os resultados. Excluir somente uma medição não apaga eventuais cópias integrais do laudo. Consulte [API.md](API.md#hera-vision).
- O passaporte inicia com exames e documentos desmarcados. Um laudo estruturado marcado acrescenta categoria, data e título. Os valores entram por seleção individual, sem a leitura anterior, o texto integral ou a imagem. A prévia deve ser conferida antes da exportação.

## Componentes locais

| Arquivo | Responsabilidade |
| --- | --- |
| `public/vision-reader.js` | Validação, processamento, PDF.js e Tesseract. |
| `public/vision-parser.js` | Metadados, marcadores, referências e equivalência para alerta de duplicidade. |
| `public/visao.js` | Importação, prévia, revisão obrigatória, documentos e vínculos. |
| `public/vision-charts.js` | Séries por marcador e unidade e histórico filtrado. |

Os scripts clássicos seguem a ordem de `public/index.html`. O leitor carrega sob demanda os módulos locais de PDF.js, distribuídos com a licença Apache 2.0 e os avisos das fontes e dos decodificadores em `public/ocr/`. Foi usado o pacote `pdfjs-dist@5.7.284`, build legacy, e o modelo `por.traineddata` de tessdata_fast com SHA-256 `c4932b937207a9514b7514d518b931a99938c02a28a5a5a553f8599ed58b7deb`. Os arquivos originais do OCR inglês e suas licenças foram mantidos.

Veja os [casos de QA](../qa/docs/casos_de_teste_ocr.md), as [ocorrências](../qa/docs/bugs_encontrados.md) e os [resultados da execução](../qa/docs/controle_de_execucao.md).
