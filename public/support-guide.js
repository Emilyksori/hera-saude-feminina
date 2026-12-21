const SupportGuide = (() => {
  const sources = {
    ciclo: [
      'Ministério da Saúde',
      'https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/cartilhas/2025/cartilha-programa-dignidade-menstrual-novembro-2025.pdf#page=7',
    ],
    dor: [
      'Telessaúde Bahia',
      'https://telessaude.saude.ba.gov.br/quais-orientacoes-e-condutas-podem-ser-iniciadas-na-aps-para-mulheres-com-suspeita-ou-diagnostico-de-endometriose/',
    ],
    tpm: ['Biblioteca Virtual em Saúde', 'https://bvsms.saude.gov.br/tensao-pre-menstrual-tpm/'],
    maternidade: [
      'Ministério da Saúde · Caderneta',
      'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-das-gestantes.pdf#page=15',
    ],
    menopausa: [
      'Biblioteca Virtual em Saúde · Ministério da Saúde',
      'https://bvsms.saude.gov.br/menopausa-e-climaterio/',
    ],
    escuta: [
      'Ministério da Saúde · Saúde mental',
      'https://www.gov.br/saude/pt-br/assuntos/noticias/2025/setembro/saude-mental-no-sus-saiba-como-buscar-atendimento/',
    ],
    diabetes: [
      'Sociedade Brasileira de Diabetes',
      'https://diretriz.diabetes.org.br/tratamento-do-dm2-no-sistema-unico-de-saude-sus/',
    ],
    cuidado: [
      'SBD · Diabetes Magazine, p. 17',
      'https://diabetes.org.br/wp-content/uploads/2026/11/DIABETESmagazine_ed13_digital.pdf#page=17',
    ],
    pressao: [
      'Ministério da Saúde · Linha de cuidado',
      'https://linhasdecuidado.saude.gov.br/portal/hipertensao-arterial-sistemica-%28HAS%29-no-adulto/unidade-de-atencao-primaria/has-cronica/',
    ],
    direitos: ['Lei 8.080 · art. 19-J', 'https://legis.senado.gov.br/norma/549956/publicacao/34619933'],
    samu: [
      'Ministério da Saúde · SAMU 192',
      'https://www.gov.br/saude/pt-br/campanhas-da-saude/2025/samu-192/samu-192/',
    ],
  }
  const cite = (k) =>
    `<a href="${sources[k][1]}" target="_blank" rel="noopener noreferrer">${sources[k][0]}</a>`
  const emergency = () =>
    `<p>Conteúdo educativo · adulto fictício com diabetes. As metas são individuais. Não extrapole para crianças ou gestantes.</p><p>Na simulação, menos de 70 mg/dL é alerta. Abaixo de 54 mg/dL é nível 2, clinicamente importante. Nível 3 depende de uma alteração grave física ou mental que exija ajuda, independentemente do número. Um valor alto isolado não define um limite universal de emergência.</p><p>Em uma emergência real, como inconsciência ou convulsão, acione o SAMU 192. Se a pessoa estiver inconsciente, em convulsão ou não puder engolir, não dê alimentos nem líquidos pela boca.</p><small>Consulta em 19/12/2026 · ${cite('diabetes')} · ${cite('cuidado')} · ${cite('samu')}</small>`
  const entries = [
    [
      'Ciclo',
      'Saúde menstrual',
      'Pergunte quais itens de higiene a pessoa prefere e garanta privacidade para usá-los.',
      'ciclo',
    ],
    [
      'Ciclo',
      'Cólicas',
      'Leve a dor a sério. Ofereça companhia para procurar atendimento quando a dor atrapalhar a rotina.',
      'dor',
    ],
    [
      'Ciclo',
      'Endometriose',
      'Se ela quiser, ajude a anotar quando a dor aparece e como afeta a rotina. A avaliação é da equipe de saúde.',
      'dor',
    ],
    [
      'Ciclo',
      'TPM',
      'Não atribua o que ela sente à fase do ciclo. Pergunte de que forma pode ajudar hoje.',
      'tpm',
    ],
    [
      'Fases',
      'Planejamento reprodutivo',
      'Respeite a decisão dela sobre ter filhos. Só participe de conversas sobre planejamento a convite dela.',
      'maternidade',
    ],
    [
      'Fases',
      'Gestação',
      'Pergunte se ela gostaria de companhia no pré-natal e ajude com o transporte.',
      'maternidade',
    ],
    [
      'Fases',
      'Pós-parto',
      'Combine refeições, visitas e tarefas para preservar o tempo de descanso e as escolhas dela.',
      'maternidade',
    ],
    [
      'Fases',
      'Climatério e menopausa',
      'Pergunte quais mudanças incomodam e se ela quer ajuda para organizar uma consulta na UBS.',
      'menopausa',
    ],
    [
      'Escuta',
      'Saúde emocional',
      'Escute sem exigir detalhes. Ofereça ajuda para procurar uma UBS ou um CAPS, se ela desejar.',
      'escuta',
    ],
    [
      'Escuta',
      'Como oferecer apoio',
      'Ofereça uma ação específica e aceite um não. Combine antes de ligar ou visitar.',
      'escuta',
    ],
    [
      'Rotina',
      'Diabetes',
      'Pergunte se há um plano de cuidado que ela quer compartilhar. Nunca ajuste medicamentos por conta própria.',
      'diabetes',
    ],
    [
      'Rotina',
      'Hipoglicemia',
      'Uma medição não substitui a avaliação do estado da pessoa. Consulte as orientações de segurança.',
      'cuidado',
    ],
    [
      'Rotina',
      'Hipertensão',
      'Não tire conclusões de uma medida isolada. Ofereça ajuda para levar os registros à consulta.',
      'pressao',
    ],
    [
      'Rotina',
      'Condições crônicas',
      'Combine o que ela quer delegar. Organizar documentos ou horários pode ajudar sem invadir a privacidade.',
      'pressao',
    ],
    [
      'SUS',
      'Direitos e serviços do SUS',
      'A lei prevê o direito da mulher a acompanhante adulto de sua escolha em consultas, exames e procedimentos. Confira situações específicas no texto da lei.',
      'direitos',
    ],
    [
      'SUS',
      'Como acompanhar uma consulta',
      'Combine o que ela quer perguntar. Deixe que ela fale primeiro. Saia da sala quando solicitado.',
      'direitos',
    ],
    [
      'Segurança',
      'Primeiros cuidados em emergências',
      'Em uma emergência real, ligue 192. Informe onde está, descreva o ocorrido e siga as orientações da regulação.',
      'samu',
    ],
    ['Escuta', 'Como ouvir sem julgar', 'Dê tempo para a pessoa concluir. Pergunte se ela quer ser ouvida ou se quer ajuda para pensar em próximos passos.', 'escuta'],
    ['Rotina', 'Organização de tarefas', 'Liste tarefas de casa, compras e transporte que você pode assumir. Combine o horário e a divisão antes de agir.', null],
    ['Segurança', 'Privacidade e consentimento', 'Peça autorização antes de ver, guardar ou repassar informações. Combine quem pode receber cada informação e respeite mudanças de decisão.', null],
  ]
  function view(favs) {
    const chapters = entries.map(([category, label, intro, key], i) => `<details class="card netGuide" data-topic="${category}" data-fav="${favs.includes(label)}">
      <summary>${img(['flower', 'moon', 'pasta', 'garden'][i % 4], 'netArt')}<span><small>${category}</small><strong>${label}</strong></span></summary>
      <div class="stack"><p>${intro}</p><p><strong>Como conversar</strong> · “Que tipo de apoio faria diferença hoje?”</p>
      <p><strong>Evite</strong> · decidir pela pessoa ou compartilhar a conversa sem autorização.</p>
      ${key ? cite(key) : ''}<button class="pill" data-net="guideFav" data-arg="${label}">${favs.includes(label) ? 'Retirar dos favoritos' : 'Favoritar'}</button></div></details>`).join('')
    return (
      title('Guia para acompanhar', 'Escolha um assunto para abrir o capítulo.') +
      `<div class="netRow">${field('Pesquisar', 'guideSearch', '', 'search')}${sel('Categoria', 'guideCategory', ['Todas', 'Favoritos', ...new Set(entries.map((v) => v[0]))])}</div><div class="grid netGuideGrid">${chapters}</div>` +
      card(
        '<h2>O que dizer e o que evitar</h2>' +
          [
            ['Você está exagerando.', 'Como posso te ajudar?'],
            ['É só uma cólica.', 'Entendo que está doendo.'],
            ['Você está de TPM?', 'Quer conversar sobre como está se sentindo?'],
            ['É só descansar.', 'Posso assumir alguma tarefa para você?'],
          ]
            .map(([a, b]) => '<p>Evite “' + a + '”<br><b>Prefira “' + b + '”</b></p>')
            .join(''),
      ) +
      card('<h2>Ajuda em emergências</h2>' + emergency())
    )
  }
  document.addEventListener('input', (e) => {
    if (!['guideSearch', 'guideCategory'].includes(e.target.name)) return
    const q = $('[name=guideSearch]').value.toLowerCase(),
      cat = $('[name=guideCategory]').value
    for (const x of document.querySelectorAll('.netGuide'))
      x.hidden =
        !x.textContent.toLowerCase().includes(q) ||
        !(cat === 'Todas' || cat === x.dataset.topic || (cat === 'Favoritos' && x.dataset.fav === 'true'))
  })
  return { view, emergency }
})()
