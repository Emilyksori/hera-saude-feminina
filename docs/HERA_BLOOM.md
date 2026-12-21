# HERA Bloom

**Cada gesto de cuidado faz o Brasil florescer.**

O jardim individual é uma representação virtual de entregas declaradas. Não mede árvores reais, pessoas atendidas, impacto financeiro ou confirmação institucional. O acesso ao apoio é livre de metas ou contribuições. A demonstração não deve usar pessoas, documentos ou medicamentos reais.

## Como usar

- Em **Meu jardim**, escolha o período, abra a ficha tocando na peça ou pela lista e personalize nome, luz e animação em Ajustes. A vista ampliada e o zoom são locais. Volte a 1× para centralizar.
- **Doar** oferece oito categorias físicas. Escolha quantidade, unidade, município e data, revise e declare uma entrega ou planeje para depois. Cada registro elegível gera uma semente. Salve a posição para ver o broto. Se fechar o editor, recupere a semente no inventário.
- **Receber apoio** reúne programas e atalhos para o HERA SUS, sem questionários. Veja [fontes e medicamentos](DOACOES_RESPONSAVEIS.md).
- **Coleção** agrupa plantas, animais, decorações, ambientes e conquistas. O primeiro cenário é a Mata Atlântica. [Arte e regras](HERA_GARDEN.md).
- **Impacto** mostra declarações em barras de dia, blocos de sete dias do mês, mês ou categoria. Selecione uma barra para abrir os registros. A semana começa na segunda. A visualização anterior usa as posições e estágios atuais das plantas daquele intervalo. Não há reconstrução de fotos históricas. Metas são voluntárias e editáveis. A contagem de espécies em metas usa as categorias de contribuição, sem a árvore bônus.
- **Campanhas empresariais** ficam no fim da primeira seção. São registros privados de nome, produto, destino informado, data, fim, meta, quantidade, unidade e versões. Não há contas verificadoras, parceria oficial, registro de pagamento ou recompensa pessoal. A contagem resumida se limita a unidades de absorventes. Outras unidades aparecem individualmente.
- **Compartilhar** gera uma prévia local quadrada ou vertical. Nome do jardim, período e estatísticas são opcionais e começam desmarcados. A arte não contém texto de placas pessoais nem campos da entrega. Evite nomes identificáveis. Confira a prévia antes de baixar ou usar o compartilhamento nativo.

## Dados e privacidade

O servidor Fastify exige titular autenticada. A tabela Garden guarda um documento JSONB versionado por conta, com chave primária e estrangeira userId. Não há busca por ID de outra pessoa. Uma transação bloqueia a linha User, lê o jardim, valida a versão, aplica um comando estrito e persiste uma auditoria sem o corpo. Uma chave UUID por tentativa permite repetir a operação com a mesma chave. São conservadas as últimas 100. Versões antigas não podem sobrescrever alterações. Após conflito, reabra o Bloom. Objetos pessoais têm o ID da contribuição e itens de conquistas têm ID estável por tipo no jardim.

Na primeira leitura, o servidor importa os registros do Journal por origem e posição. O Bloom anterior só aceitava absorventes em unidades, inclusive nas campanhas. A meta positiva de absorventes é importada. O histórico anterior permanece no Journal. O PATCH legado para essas duas coleções passa a responder 409 após a importação. Use exclusivamente a API Bloom para alterações seguintes. Cada edição preserva os valores anteriores. O cancelamento é terminal e retira a planta pessoal das consultas ativas. A árvore bônus requer categorias distintas. Os demais colecionáveis já adquiridos permanecem como conquistas.

Uma entrega com categoria, data, município, destino e empresa iguais à de outro registro ativo deve ser agrupada. A quantidade não multiplica prêmios. Essa regra evita repetição acidental, sem certificar doações ou impedir declarações falsas. A HERA não envia informações do Bloom ao Insights, rede de apoio, Passaporte ou diário clínico. Eventual integração exigirá consentimento próprio, agregação e supressão de grupos pequenos.

## Laboratório e apresentação

No [laboratório Bloom](http://localhost:3400), use contas fictícias de titular. A aplicação real em 3000 não oferece cenários ou aceleração. O [laboratório Support](http://localhost:3300) continua separado. Os exemplos são locais, com ordem fixa e datas relativas ao dia do servidor. Identidade, versão e sessão continuam privadas. O modo sintético exige a configuração explícita da pilha, sem produção. O gerador exige conta sem entradas e sem peças posicionadas. Para trocar a amostra, use outra conta de teste.

1. Na conta A vazia, abra Bloom, escolha Quero doar e declare um pacote de absorventes em município fictício. Mostre a revisão e o aviso de declaração.
2. Selecione uma casa livre, salve, toque no ipê ou abra Lista. Regue e confira a muda. Use Acelerar apenas no laboratório.
3. Arraste, salve, abra Organizar meu jardim e confira a fixação. Mostre cancelar, desfazer e salvar.
4. Na conta B vazia escolha **5 registros** ao fim da página e salve a sugestão. Mostre a capivara perto do lago, cinco espécies de entregas e a árvore de luz adicional. Para a cena com mais aves use 10. Com 50 ou 100, mostre os excedentes no inventário.
5. Selecione Noite, abra Coleção, consulte Impacto → Mês e selecione uma barra. Baixe um PNG sem informações pessoais.
6. Saia e faça login na mesma conta. Confira nome e posições. Abra apoio e compare doação, distribuição e descarte.

## Limites e próximos passos

A composição não é um simulador ecológico. Algumas copas se sobrepõem e os animais têm movimentos breves, sem navegação autônoma. Falta homologar Safari físico, VoiceOver, câmera e compartilhamento nativo. O OCR é auxiliar. Não há campanhas externas sincronizadas, aprovação de medicamentos nem categorias extras sem fonte. Avaliar paginação e normalização para coleções muito grandes antes de ampliar o piloto. O documento tem limite de 1,5 milhão de caracteres e cada comando de organização aceita até mil mudanças. Não há contas corporativas, expansão de terreno ou outros biomas ativos. Consulte [testes](TESTES.md#etapa-11) e [backup e reversão](DEPLOY_PRODUCAO.md#backup-restauração-e-reversão).

A consulta municipal usa cidade e UF do perfil ou uma busca manual. O registro mantém o município original. Curitiba apresenta assistência farmacêutica e descarte. Sorocaba distingue retirada no programa público e doação à farmácia comunitária. [Curitiba, medicamentos](https://saude.curitiba.pr.gov.br/conteudo/medicamentos/1050) · [Curitiba, coleta](https://coletalixo.curitiba.pr.gov.br/) · [Sorocaba, Programa de Medicamento Gratuito](https://saude.sorocaba.sp.gov.br/destaques/programa-de-medicamento-gratuito/) · [Uniso, Farmácia Comunitária](https://uniso.br/arquivos/pdf/manual-do-aluno.pdf#page=13)


A consulta de farmácias usa a lista nacional do Farmácia Popular de 30/11/2026. O seletor usa município e UF do catálogo territorial e oferece os bairros que constam nos endereços da lista. A ausência de registro no recorte não comprova ausência de serviço. Farmácias participantes, pontos de doação e locais de descarte têm finalidades distintas. [Fonte oficial](https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular/publicacoes/farmacias-participante-do-programa-farmacia-popular/view)

Para reimportar a mesma planilha em ambiente de desenvolvimento, execute `python3 scripts/import-farmacia-popular.py caminho-da-planilha.xlsx` na raiz. O importador grava endereço e bairro em arquivos por UF e omite CNPJ e razão social.
