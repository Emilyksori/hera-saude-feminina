# Movimento na HERA

A abertura usa a marca enquanto a sessão é verificada. A passagem para login e cadastro mantém a mesma ilustração e move só a superfície do formulário. O gesto com maior liberdade expressiva é o dos personagens. Os formulários e as rotas usam movimento curto para indicar continuidade e deixam os controles acessíveis imediatamente.

| Token | Valor | Uso |
| --- | --- | --- |
| `--motion-fast` | 140 ms | Pressão e seleção localizada |
| `--motion-normal` | 220 ms | Entrada de rota e marcador móvel |
| `--motion-enter` | 260 ms | Entrada no formulário público e envelopes |
| `--motion-exit` | 160 ms | Retorno, saída de diálogo e conclusão de progresso |
| `--motion-distance` | 12 px | Deslocamento de tela no modo Completo. Suave usa 6 px |
| `--motion-scale` | 0,975 | Pressão em controles |
| `--motion-ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Desaceleração das chegadas e do feedback |
| `--motion-ease-in-out` | `cubic-bezier(0.32, 0.72, 0, 1)` | Curva disponível para trajetos de ida e volta |

## Rotas, modais e estados

- `Experience.changeScreen` cancela a transição em curso, executa a renderização e coordena foco, chegada e estado ocupado. A direção em Voltar e Avançar vem da posição no histórico.
- `Experience.track` associa uma promessa à tela atual. A barra de progresso aparece quando existe trabalho assíncrono. Uma resposta atrasada de outra tela não conclui a barra da tela atual.
- `Experience.enterScreen` mantém uma animação por elemento, evita animar dois níveis da mesma entrada e aceita quadros específicos para o contexto. Conteúdo e foco permanecem utilizáveis quando Web Animations API está indisponível.
- A barra móvel mantém os ícones e rótulos. O marcador percorre a distância até a aba atual, que mantém `aria-current`.
- O diálogo nativo retém o foco e fecha por Escape. Em navegadores com transições discretas, a saída usa opacidade por até 160 ms. O menu Registrar fica junto à base da tela estreita. Formulários continuam com o fechamento nativo em navegadores sem esse suporte.
- Aparência e preferências são aplicadas na mesma atualização. A confirmação da paleta pode mover a amostra local. As cores de texto e superfície entram juntas para manter contraste durante a troca.
- Em Bloom, o motor original desenha uma imagem estática quando a conta ou o sistema desliga o movimento. A cena suspende a atualização quando sai de vista. Em Support, o envelope responde à passagem do ponteiro preciso e a ilustração do topo permanece estática.

## Personagens

| Personagem | Reação principal |
| --- | --- |
| Sol | Sorriso com salto curto e retorno |
| Nuvem | Gotas escalonadas e piscada |
| Lua | Inclinação e bocejo |
| Cacto | Contração breve e inclinação dos detalhes |
| Onda | Balanço lateral e mudança de expressão |
| Tulipa | Coração pulsa enquanto o corpo se inclina |
| Folha | Balanço delicado e expressão serena |
| Faísca | Salto e brilho localizado |
| Bolha | Inclinação e subida das bolhas |
| Pedrinha | Compressão lenta e olhos relaxando |

Os gestos duram de 270 a 360 ms no modo Completo, com um atraso pequeno para detalhes repetidos. O modo Suave encurta cada gesto. O carrossel limita o deslocamento visual a 24 px e admite um gesto curto quando a velocidade indica intenção. Teclado, setas e grade oferecem o mesmo resultado. Ao ocultar a aba ou ativar Reduzir Movimento, os gestos em curso são cancelados. No modo Essencial e na opção Sem animação, a seleção é comunicada por rótulo, contorno e estado nativo.

## Teste de mudanças

Associe um propósito ao efeito, preserve a ação sem movimento e verifique começo, interrupção, fechamento e foco. Use transformações e opacidade com área pequena. Evite depender de fim de animação para salvar, abrir, fechar ou habilitar controles. Confira arquivos em [Evidências da revisão](../qa/evidencias/hera-experience-revisao/index.html) e teste o dispositivo físico conforme [Acessibilidade](ACESSIBILIDADE.md).

A abertura de uma seção recolhível dá feedback com opacidade de 140 ms quando o navegador fornece o estado anterior do evento nativo. O foco continua no controle da seção. Avisos de sucesso entram com deslocamento de 5 px e duração de 160 ms na primeira mensagem, enquanto mensagens consecutivas trocam texto imediatamente. Ao mudar de tela, ocultar a aba ou optar por Sem animação, a animação ativa da barra de rota também é cancelada.

## Entrada e autenticação

A abertura, o login confirmado e a criação de conta reutilizam a mesma tela de carregamento. A marca HERA fica dentro de um anel animado com a paleta disponível. A tela fica visível por pelo menos 2,2 segundos quando as animações estão ativas e continua aberta se os dados ainda estiverem chegando. Com movimento reduzido ou desligado, a marca fica estática durante a espera real. Erros de credenciais continuam no formulário de login.
