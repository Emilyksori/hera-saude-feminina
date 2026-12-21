# Plano de testes da HERA

Verifique os fluxos da titular, da pessoa acompanhante e da gestão, incluindo a separação de contas, a proteção dos dados e a compatibilidade das migrations. Use a [matriz de rastreabilidade](matriz_rastreabilidade.md) para selecionar os cenários de cada módulo.

## Ambiente

Use Node.js 24, PostgreSQL 17 isolado e dados exclusivamente sintéticos. Prepare bancos separados para as integrações e para testes de navegador. Para homologação, use uma instância dedicada com HTTPS e mantenha SMTP, IA remota e integrações externas desativadas. Siga o [guia de execução](../../docs/TESTES.md).

## Cobertura

1. Execute build, lint, typecheck e testes automatizados. Aplique as migrations e execute as integrações sobre o PostgreSQL isolado.
2. No navegador, cubra cadastro com conta vazia, persistência, concorrência, sessão, papéis e permissões. Verifique convites e revogação em sessões distintas.
3. Confira diário, ciclo e fases, jornada SUS, Vision, Passaporte, Devices, Care, Bloom e Insights. Nos indicadores, inclua dados insuficientes, recortes complementares e revogação de consentimento.
4. Em dispositivos físicos, teste câmera e seleção de arquivos, revisão de OCR, exportação, teclado virtual, instalação da PWA e leitores de tela. Confira 360 e 390 px, paletas, movimento reduzido e retorno de foco. [Casos de OCR](casos_de_teste_ocr.md#homologação-manual-após-a-hospedagem-na-vps) · [Acessibilidade](../../docs/ACESSIBILIDADE.md)
5. Ensaie persistência após reinício do banco de teste. Antes de uma atualização autorizada, valide a restauração do backup em ambiente isolado e a compatibilidade do esquema.

## Critérios de encerramento

Bloqueie a aprovação em caso de acesso a dados de outra conta, vazamento de conteúdo revogado, divulgação de agregados protegidos, perda de dados, falha de migration ou regressão impeditiva de navegação. Registre revisão, ambiente, navegador, caso e resultado. Identifique separadamente casos pendentes e retestes. Armazene os artefatos de execução fora do Git. [Ocorrências](bugs_encontrados.md) · [Histórico de QA](controle_de_execucao.md)
