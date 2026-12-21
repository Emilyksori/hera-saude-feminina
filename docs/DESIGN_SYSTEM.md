# Design system da HERA

A experiência usa as quatro famílias existentes (Bordô, Azul, Rosa e Original) e oito famílias adicionais. A mesma família admite aparência clara, escura ou definida pelo sistema. Bordô aparece como Cereja e Azul como Oceano no seletor. Para contas anteriores, o tema gravado define a família inicial.

Em `public/experience.css`, `--color-background` define o plano de fundo, `--color-surface` reúne conteúdo relacionado, `--color-text` e `--color-text-muted` organizam leitura e apoio. `--color-primary` sinaliza ação, foco e seleção, com `--color-on-primary` para texto sobre o botão. No tema Cereja, o rosa mais claro tem função de destaque e os vinhos próximos criam planos distintos. O painel de gestão mantém sua identidade institucional.

A barra usa ícones e texto nos destinos. O item atual tem fundo próprio e `aria-current`. Status e alertas têm mensagens escritas, inclusive quando a cor varia por tema. Controles principais usam alvos de 48 px, ampliados para 56 px quando solicitado.

O hover com ponteiro preciso indica interação com alterações discretas de escala ou posição dos elementos. O botão reage ao pressionamento em 140 ms. A ilustração de boas-vindas e login usa uma transição interrompível para acompanhar o cursor com deslocamento limitado e voltar ao centro. Toque e movimento reduzido mantêm a ilustração estática. A digitação e a navegação por teclado seguem imediatamente. O modo Essencial, a opção Sem animação e a preferência do sistema reduzem os efeitos.

A marca HERA faz uma entrada curta durante a verificação da sessão. Boas-vindas, login e cadastro compartilham o painel ilustrado e dão entrada ao conteúdo em 260 ms. No desktop, a ilustração conserva o enquadramento mesmo quando um formulário precisa de mais altura e permite rolagem. Nas rotas internas, o conteúdo se desloca 14 px em 230 ms, com texto na opacidade normal. A barra acompanha as operações pendentes e termina quando o conteúdo chega. Os controles seguem disponíveis durante a transição. A navegação por teclado, o Modo Essencial e a opção de movimento reduzido exibem o conteúdo imediatamente. A engrenagem e o avatar da titular abrem o perfil. O Insights mantém o painel lateral em telas largas e ancora a lista de seções no topo de telas estreitas.

## Revisão incremental

As doze paletas continuam aplicadas por tokens. A galeria usa radios nativos e mantém o rótulo ao lado do controle. As amostras mostram as cinco cores de cada família. As regras de `experience.css` que dão acabamento aos formulários públicos, à navegação e à personalização ficam junto aos respectivos seletores. Bloom, Devices, Support e Insights mantêm seus estilos de módulo. [Tokens e movimento](MOTION_DESIGN.md)

## Controles temáticos e navegação

Seletores de mês e território, tooltips e campos nativos do Insights usam superfícies e texto da paleta. Preserve o token de borda, o `color-scheme` e o foco visível ao alterar estilos dos controles. As regras ficam em `public/premium.css` e `public/insights.css`. Preserve os IDs legados de tema aceitos pelo perfil.

Os arquivos locais de Manrope, Sora e Cormorant Garamond são distribuídos com os respectivos avisos SIL Open Font License em `public/`.
