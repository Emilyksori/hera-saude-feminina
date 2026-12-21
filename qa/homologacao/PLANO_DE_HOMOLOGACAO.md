# Plano de homologação 1.0.0

Avaliar a candidata congelada na `main` com foco nos fluxos essenciais, privacidade, clareza das informações de saúde e preparação para a banca. A aceitação restringe-se aos cenários e perfis registrados. A aprovação definitiva cabe à responsável pelo projeto.

1. Identificar a candidata e a imagem efetiva, comparar diferenças de runtime, conferir o backup e a saúde da infraestrutura.
2. Aproveitar [resultados de QA](../relatorios/RELATORIO_EXECUCAO.md), [matriz](../requisitos/MATRIZ_DE_RASTREABILIDADE.csv), [riscos](../planejamento/MATRIZ_DE_RISCOS.md), [defeitos](../defeitos/DEFECT_LOG.md) e [evidências de reteste](../relatorios/EVIDENCIAS.md) quando o commit ou a equivalência forem demonstrados.
3. Retestar cadastro, ciclo, PDF e revogação em PostgreSQL separado. Conferir a versão publicada por HTTPS e Chromium, com contas sintéticas existentes e bloqueio das escritas de domínio. Permitir login e logout para verificar perfil e sessão. Abrir somente a prévia do OCR e cancelar. Capturar apenas as páginas públicas.
4. Dar um resultado por jornada. PASS exige evidência do critério da matriz no escopo amostrado. FAIL indica desvio observado. BLOCKED identifica uma dependência indisponível apesar da evidência parcial. A contagem de executadas com veredito soma PASS e FAIL.
5. Registrar o parecer de entrega separadamente dos resultados técnicos. Um problema de demonstração pode impedir a entrega à banca ainda que o fluxo funcione em laboratório. Adiar publicação se houver falha essencial, risco crítico, requisito obrigatório ausente ou evidência insuficiente de uma condição indispensável.

Os procedimentos foram verificações automatizadas e inspeções por agente. Não houve sessão de aprovação com pessoa avaliadora, ensaio de carga, alteração da infraestrutura ou avaliação clínica.
