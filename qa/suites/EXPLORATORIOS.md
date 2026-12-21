# Sessão exploratória de navegação nas fases

## Rodada de 21/12/2026

Hipótese. Depois de selecionar uma fase, a navegação deve nomear o destino de acordo com a fase, e a preferência deve permanecer após recarga.

No Cypress Electron em loopback, cada cenário abriu uma titular sintética independente. A primeira tentativa usou o atalho Mudar fase, ausente na tela inicial do ciclo desta revisão. O reteste entrou pela engrenagem e confirmou a divergência de rótulo nas três fases. O cenário funcional seguinte aguardou a resposta real do PATCH, releu o modo na API e abriu Pré-natal, Recuperação ou Sintomas pela aba disponível. As três jornadas abriram após recarga.

O rótulo foi registrado em CT-FASE-NAV e BUG-HERA-002. Os artefatos estão em `baseline/navegador/phases*.log`, JUnit e imagens de falha. A verificação não cobre o cálculo gestacional, todos os campos das jornadas, nem recomendações clínicas.

## Próximas sessões

| Caso | Missão |
| --- | --- |
| CT-CICLO-EST | Procurar ambiguidades entre previsão, registro e uso contraceptivo em conta vazia e histórico irregular. |
| CT-CLIN-UX | Inspecionar comunicação em registros sintéticos negados, históricos e ambíguos sem interpretar clinicamente. |
| CT-PDF-LAYOUT | Verificar paginação, acentos, margens, ordenação e sobreposição com histórico extenso. |
| CT-MOBILE | Verificar teclado virtual, VoiceOver, câmera, instalação e orientação em aparelho físico. |
