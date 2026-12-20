# Motor do jardim

A entrada clássica em community.js carrega bloom.js e bloom-art.js ao abrir Bloom. O navegador desenha uma ilha em Canvas 2D. Não há renderização na API, downloads de arte ou bibliotecas 3D. A lista e o seletor de destino permitem operar por teclado sem interpretar os pixels. O motor usa Path2D, traços curvos, luz graduada, camadas de solo e folhagem pseudoaleatória com semente fixa. Cada posição tem sombra de contato. O horário do dispositivo escolhe a iluminação automática. O dia de cuidados segue São Paulo no servidor.

## Espaço e custos

Plano de 960 × 680, canvas de 1440 × 1020, grade 7 × 7. Para a posição (x, y), a âncora fica em (480 + 64(x−y), 365 + 33(x+y−6+tamanho−1)). A inversa localiza o ponto para toque e arraste. A ordenação pela coordenada vertical da base permite oclusão pelas copas. Lago e casa usam 2 × 2. As demais peças ocupam uma posição. A colisão vale para bases, não para cada pixel. Use Lista se uma copa cobrir outra peça.

A edição mantém cópia e até 15 passos de desfazer. A organização automática começa pelas peças fixas, posiciona estruturas, animais e plantas, pondera distância e profundidade e limita árvores altas a 14 na parte posterior para preservar clareiras. É possível preencher mais posições à mão. O excesso permanece no inventário. Salvar envia identificadores, posição, orientação e fixação. Cancelar abandona o rascunho. Não há reorganização durante a leitura.

O motor conserva os dois terrenos mais recentes e até 88 imagens de objetos por tipo, luz e etapa. Um único requestAnimationFrame por cena anima movimentos discretos e partículas. A cena interrompe o desenho com aba oculta e respeita movimento reduzido. A medição de QA usa um laço separado, sem o limitador das animações ambientais. Consulte o [benchmark](../qa/docs/desempenho_hera_bloom.md).

## Catálogo e crescimento

| Categoria | Planta | Significado |
| --- | --- | --- |
| Absorventes | Ipê-rosa | Dignidade menstrual |
| Medicamentos | Jacarandá | Cuidado |
| Sabonetes e higiene | Ipê-amarelo | Bem-estar |
| Fraldas infantis | Jabuticabeira | Acolhimento |
| Fraldas geriátricas | Araucária | Proteção |
| Kits de maternidade | Quaresmeira | Novos começos |
| Cuidado pessoal | Bromélia | Solidariedade |

A árvore de luz é uma criação artística de bônus. As contagens de plantas incluem o bônus. A capivara exige cinco espécies de contribuição distintas. Os demais animais são borboleta, beija-flor, vagalumes, tucano e arara. As 14 decorações incluem placas, casa, fonte, lago e caminho. Duas peças iniciais gratuitas ficam guardadas. A ilha começa sem plantas ou entregas. A Mata Atlântica é o único cenário finalizado, com quatro luzes e modo automático. Os outros cinco biomas aparecem como futuros.

Os estágios usam 0, 1, 2, 5 e 10 pontos. A primeira colocação salva transforma a semente em broto. Depois, cada dois dias de calendário acrescentam um ponto. Regar, cuidar e concluir a leitura de uma planta somam um ponto cada, uma vez por dia e por ação. O servidor deriva o estágio do plantio, do histórico e do avanço sintético exclusivo do laboratório. O tempo não mata plantas e a quantidade doada não altera o crescimento. Conquistas liberam peças sem exigir manutenção. Acelerar em laboratório soma três pontos.

Consulte as fontes botânicas nos links de cada ficha, verificados em 20/12/2026, incluindo [IBGE](https://educa.ibge.gov.br/jovens/materias-especiais/21592-os-biomas-brasileiros.html), [Embrapa](https://www.embrapa.br/en/web/florestas/araucaria/perguntas-e-respostas), [Itu](https://itu.sp.gov.br/jabuticabeira/) e [Prefeitura de São Paulo](https://prefeitura.sp.gov.br/web/meio_ambiente/w/noticias/297961). As ilustrações não são chaves de identificação científica e não representam plantio real.
