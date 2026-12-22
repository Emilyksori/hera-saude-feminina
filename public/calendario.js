const calendarAlarms = ['No dia, às 9h', '1 dia antes', '2 dias antes', '1 semana antes', 'Sem alarme']
function calendarText(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/[;,]/g, '\\$&')
}
function calendarFold(line) {
  const encoder = new TextEncoder()
  let out = '',
    size = 0
  for (const char of line) {
    const bytes = encoder.encode(char).length
    if (size + bytes > 75) {
      out += '\r\n '
      size = 1
    }
    out += char
    size += bytes
  }
  return out
}
function calendarFile({ date, time = '', alarm = '1 dia antes', title, description, uid, now = new Date() }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)))
    throw Error('Confira a data e o horário.')
  const day = date.replaceAll('-', '')
  const days = { 'No dia, às 9h': 0, '1 dia antes': 1, '2 dias antes': 2, '1 semana antes': 7 }[alarm]
  // Sem horário o evento dura o dia todo e começa à meia-noite; o alarme toca às 9h do dia escolhido.
  const minutes = time ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) : 0
  const offset = days ? (time ? -days * 1440 : 540 - days * 1440) : 540 - minutes
  const trigger = (offset < 0 ? '-' : '') + 'PT' + Math.abs(offset) + 'M'
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//HERA//Jornada SUS//PT-BR',
      'CALSCALE:GREGORIAN',
      ...(time
        ? [
            'BEGIN:VTIMEZONE',
            'TZID:America/Sao_Paulo',
            'BEGIN:STANDARD',
            'DTSTART:20190217T000000',
            'TZOFFSETFROM:-0200',
            'TZOFFSETTO:-0300',
            'TZNAME:-03',
            'END:STANDARD',
            'END:VTIMEZONE',
          ]
        : []),
      'BEGIN:VEVENT',
      'UID:' + uid,
      'DTSTAMP:' + now.toISOString().replace(/[-:]|\.\d{3}/g, ''),
      ...(time
        ? ['DTSTART;TZID=America/Sao_Paulo:' + day + 'T' + time.replace(':', '') + '00', 'DURATION:PT1H']
        : ['DTSTART;VALUE=DATE:' + day]),
      'SUMMARY:' + calendarText(title),
      'DESCRIPTION:' + calendarText(description),
      ...(days === undefined
        ? []
        : [
            'BEGIN:VALARM',
            'ACTION:DISPLAY',
            'DESCRIPTION:' + calendarText(title),
            'TRIGGER:' + trigger,
            'END:VALARM',
          ]),
      'END:VEVENT',
      'END:VCALENDAR',
    ]
      .map(calendarFold)
      .join('\r\n') + '\r\n'
  )
}
function calendarDates(step) {
  return [
    ['Agendamento', step.scheduled],
    ['Lembrete pessoal', step.reminder],
  ].filter(([, date]) => date && date >= today)
}
function calendarButton(step, active) {
  if (!active || step.closed || step.attended || !calendarDates(step).length) return ''
  return (
    '<button type="button" class="pill" data-sus-calendar="' +
    esc(step.id) +
    '" onclick="openSusCalendar(this)">Adicionar ao calendário</button>'
  )
}
function openSusCalendar(button) {
  const step = $('#susContent')?.reportSteps.find((item) => item.id === button.dataset.susCalendar)
  if (!step) return
  const dates = calendarDates(step).map(([label, date]) => [fmt(date) + ' · ' + label, date, label])
  if (!dates.length) return toast('Informe uma data futura de agendamento ou lembrete.')
  pop(
    'Adicionar ao calendário',
    '<form class="stack" id="susCalendar"><p>A HERA cria o arquivo neste aparelho e não envia nada. O calendário do aparelho pode sincronizar o evento com serviços de nuvem, como iCloud ou Google.</p>' +
      sel(
        'Data',
        'calendarDate',
        dates.map(([label]) => label),
        dates[0][0],
      ) +
      field('Horário (opcional)', 'calendarTime', '', 'time') +
      sel('Alarme', 'calendarAlarm', calendarAlarms, '1 dia antes') +
      '<small>O evento usa o título “Compromisso de saúde — HERA”. Marque abaixo somente o que aceita mostrar no calendário.</small>' +
      (step.specialty ? check('Incluir a especialidade', 'calendarSpecialty', false) : '') +
      (step.unit ? check('Incluir a unidade', 'calendarUnit', false) : '') +
      '<button class="btn">Baixar arquivo de calendário</button><p role="status"></p></form>',
  )
  const form = $('#susCalendar'),
    el = form.elements
  form.onsubmit = (event) => {
    event.preventDefault()
    const status = form.querySelector('[role=status]')
    try {
      const [, date, label] = dates.find(([text]) => text === el.calendarDate.value)
      const file = calendarFile({
        date,
        time: el.calendarTime.value,
        alarm: el.calendarAlarm.value,
        title: 'Compromisso de saúde — HERA',
        description: [
          label === 'Lembrete pessoal'
            ? 'Lembrete criado por você na HERA.'
            : 'Data informada por você na HERA.',
          el.calendarSpecialty?.checked && 'Especialidade: ' + step.specialty,
          el.calendarUnit?.checked && 'Unidade: ' + step.unit,
          'Confirme data e horário com a unidade de saúde.',
        ]
          .filter(Boolean)
          .join('\n'),
        uid: crypto.randomUUID() + '@hera.invalid',
      })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([file], { type: 'text/calendar;charset=utf-8' }))
      a.download = 'compromisso-hera.ics'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 20000)
      status.textContent = 'Arquivo gerado. Abra-o para adicionar ao calendário.'
    } catch (e) {
      status.textContent = e.message
    }
  }
}
