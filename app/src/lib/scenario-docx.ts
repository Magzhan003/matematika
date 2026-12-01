/**
 * The lesson scenario as a Word file: the teacher's short-term plan (ҚМЖ / КСП, the school form: header table + the course of
 * the lesson in five columns, worksheet, answers) or the worksheet for the class alone.
 */
import type { Formula } from '../data/formulas'
import type { Kmzh } from '../data/kmzh7'
import { geometrySections, topicById, type L } from '../data/topics'
import type { Lang } from '../i18n'
import { block, cell, docx, omml, p, pageBreak, rich, run, sectionEnd, table, type Cell } from './docx'
import type { Item, Scenario, Stage, StageKey, StageLabel } from './scenario'

export type Words = {
  heading: string; gradeLabel: string; min: string; stage: (k: StageLabel) => string; variant: (n: number) => string
  rule: string; worked: string; answer: string; homework: string; reflectTitle: string; reflectQ: string[]; name: string
}

/* ---------- the words of the form ---------- */
const F = {
  kz: {
    title: 'Қысқа мерзімді жоспар', org: 'Білім беру ұйымының атауы', subject: 'Пән', section: 'Бөлім', teacher: 'Педагогтің аты-жөні', date: 'Күні', klass: 'Сынып', present: 'Қатысушылар саны', absent: 'Қатыспағандар саны',
    topic: 'Сабақтың тақырыбы', goals: 'Оқу бағдарламасына сәйкес оқыту мақсаттары', aim: 'Сабақтың мақсаты', criteria: 'Бағалау критерийлері', values: 'Құндылықтарға баулу', course: 'Сабақтың барысы',
    cols: ['Сабақтың кезеңі / уақыты', 'Педагогтің әрекеті', 'Оқушының әрекеті', 'Бағалау', 'Ресурстар'],
    all: 'Барлық оқушылар', most: 'Көптеген оқушылар', some: 'Кейбір оқушылар',
    maths: 'Математика', algebra: 'Алгебра', analysis: 'Алгебра және анализ бастамалары', geometry: 'Геометрия',
    aims: (t: string) => [`«${t}» тақырыбының негізгі ережесін біледі, қарапайым тапсырмада қолданады.`, 'ережені тиісті есептерге дұрыс қолданып, шешу жолын түсіндіреді.', 'өздігінен есеп шығарып, шешімін тексереді және негіздейді.'],
    crit: (fs: string[]) => [...(fs.length ? [`формулаларды жазады және түсіндіреді: ${fs.join('; ')}`] : ['тақырыптың негізгі ережесін айтады және түсіндіреді']), 'ережені есеп шығаруға қолданады', 'есептеуді дұрыс орындап, жауабын тексереді'],
    vals: [['Еңбекқорлық және кәсіби біліктілік', 'тапсырманы соңына дейін ұқыпты орындайды, өз жұмысын тексереді'], ['Бірлік және ынтымақ', 'жұппен бірлесіп жұмыс істейді, бір-біріне көмектеседі'], ['Әділдік және жауапкершілік', 'өз жұмысын және сыныптасының жұмысын әділ бағалайды'], ['Заң мен тәртіп', 'сабақтағы келісілген ережелерді сақтайды, уақытты тиімді пайдаланады'], ['Жасампаздық және жаңашылдық', 'есепті шешудің тиімді, өзіндік тәсілін іздейді']],
    fa: ['«Бас бармақ»', '«Екі жұлдыз, бір тілек»', '«Смайлик»', '«Бағдаршам»'], fb: 'ҚБ', desc: 'Дескриптор', pt: 'балл', total: 'Барлығы',
    begin: 'Сабақтың басы', middle: 'Сабақтың ортасы', end: 'Сабақтың соңы', recallName: 'Еске түсіру', newName: 'Жаңа тақырып', taskN: (n: number) => `${n}-тапсырма`, solo: 'жеке жұмыс', pair: 'жұптық жұмыс', breakName: 'Сергіту сәті', checkName: 'Өздік жұмыс',
    t1: '1. Ұйымдастыру кезеңі.', t1b: 'Сәлемдесу, оқушыларды түгендеу, ынтымақтастық атмосферасын құру.', t2: '2. Үй тапсырмасын тексеру', t2b: '(жұптық тексеру, жауаптар тақтада).', t3: '3. «Ой қозғау».', oral: 'Ауызша тапсырмалар', prev: (t: string) => `(«${t}» тақырыбын қайталау):`, after: 'Оқушылармен бірге сабақтың тақырыбы мен мақсаты анықталады.',
    s1: ['Мұғаліммен сәлемдеседі, сабаққа дайындығын тексереді.', 'Үй жұмысын жұпта тексеріп, қатесін түзетеді.', 'Тапсырмаларды ауызша, тізбек бойынша орындайды.', 'Тақырып пен мақсатты тұжырымдайды.'], d1: 'алдыңғы тақырыптың негізгі ұғымдарын еске түсіреді',
    r: 'Оқушылар формулалар мен ережелерді атайды, мұғалім тақтаға жазады.', noRec: 'Алдыңғы сабақтың ережелері ауызша қайталанады.', s2: ['Формулалар мен ережелерді атайды, дәптерге жазады.'], d2: 'қажетті формулалар мен ережелерді дұрыс айтады',
    aimsSoch: ['тоқсан тақырыптарының негізгі ережелерін қарапайым тапсырмаларда қолданады.', 'типтік есептерді дұрыс шығарып, шешімін жазады.', 'күрделі тапсырмаларды өздігінен орындап, шешімін негіздейді.'], critSoch: ['тоқсан тақырыптарының формулалары мен ережелерін қолданады', 'шешу жолын толық жазады', 'есептеуді дұрыс орындап, жауабын тексереді'], s1b: ['Мұғаліммен сәлемдеседі, жұмысқа дайындалады.', 'Нұсқасын алып, тапсырмалармен танысады.'], lessonNo: 'Сабақ №', exampleName: 'Үлгі есеп', exampleDo: 'Үлгі есепті талдау.', d3b: 'үлгі есептің шешу қадамдарын түсіндіреді', instr: 'Жұмысты орындау тәртібі мен уақыты түсіндіріледі, нұсқалар таратылады.', ckBig: 'Оқушылар жұмысты өздігінен, екі нұсқа бойынша орындайды. Мұғалім уақыт пен тәртіпті қадағалайды.', s7b: ['Өз нұсқасын өздігінен орындайды.', 'Жұмысын тексеріп, тапсырады.'], byCrit: 'балл қою (дескриптор бойынша)', explain: 'Түсіндіру.', s3: ['Мұғаліммен бірге ережені қорытып шығарады, дәптерге жазады.', 'Мысалды қадамдап талдап, өз мысалын келтіреді.'], d3: 'жаңа ережені біледі және мысалмен түсіндіреді', pairFa: '(жұптық)', book: 'Жаңа материал оқулық бойынша түсіндіріледі.',
    ws: 'Жұмыс парағындағы тапсырмалар:', help: 'Қиналған оқушыларға ереже жазылған карточка-тірек береді.', s4: ['Тапсырманы жеке орындайды.', 'Жауаптарын үлгімен салыстырып, өзін-өзі тексереді.'], each: (n: number) => `әр тапсырманы дұрыс орындайды: 1 балл (барлығы ${n} балл)`, self: 'өзін-өзі бағалау (үлгі бойынша)',
    defend: 'Шешу жолын жұпта талқылап, бір жұпқа тақтада қорғауды ұсынады.', s5: ['Жұппен талқылап шешеді.', 'Бір жұп тақтада шешімін қорғайды, қалғандары салыстырады.'], pairB: 'жұптық бағалау',
    br: '«Иә болса қол жоғары, жоқ болса отырамыз»: мұғалім тақырып бойынша тұжырымдар айтады.', s6: ['Тұжырымның дұрыс-бұрыстығына қимылмен жауап береді.'], praise: 'Мадақтау.',
    ck: 'Екі нұсқа бойынша өздік жұмыс, содан кейін жауаптар арқылы өзара тексеру.', s7: ['Өз нұсқасын өздігінен орындайды.', 'Көршісімен жұмыс алмасып, тексереді.'], mutual: 'өзара бағалау',
    refl: 'Рефлексия.', sum: 'Сабақты қорытындылап, жиналған балдарды есептейді (белсенділік үшін тағы 2 балл).', s8: ['Рефлексияға қатысады.', 'Үй тапсырмасын күнделікке жазады.'],
    site: '«Математика» сайты: Сабақ сценарийі', siteF: '«Математика» сайты: Формулалар', board: 'Тақта', sheet: 'Жұмыс парағы', card: 'Карточка-тірек', sticker: 'Стикерлер', textbook: 'Оқулық', tb7: (n: number, pg: string) => `Оқулық: Алгебра 7, Әбілқасымова А.Е. т.б., «Мектеп», 2025, § ${n} (${pg} б.)`,
    answers: 'Мұғалімге: жауаптар', noPrint: '(оқушыларға басып шығармаңыз)', warm: 'Ауызша тапсырмалар',
  },
  ru: {
    title: 'Краткосрочный план урока', org: 'Наименование организации образования', subject: 'Предмет', section: 'Раздел', teacher: 'Ф. И. О. педагога', date: 'Дата', klass: 'Класс', present: 'Количество присутствующих', absent: 'Количество отсутствующих',
    topic: 'Тема урока', goals: 'Цели обучения в соответствии с учебной программой', aim: 'Цель урока', criteria: 'Критерии оценивания', values: 'Привитие ценностей', course: 'Ход урока',
    cols: ['Этап урока / время', 'Действия педагога', 'Действия ученика', 'Оценивание', 'Ресурсы'],
    all: 'Все учащиеся', most: 'Большинство учащихся', some: 'Некоторые учащиеся',
    maths: 'Математика', algebra: 'Алгебра', analysis: 'Алгебра и начала анализа', geometry: 'Геометрия',
    aims: (t: string) => [`знают основное правило темы «${t}» и применяют его в простом задании.`, 'верно применяют правило в задачах и объясняют ход решения.', 'решают самостоятельно, проверяют и обосновывают решение.'],
    crit: (fs: string[]) => [...(fs.length ? [`записывает и объясняет формулы: ${fs.join('; ')}`] : ['формулирует и объясняет основное правило темы']), 'применяет правило при решении задач', 'верно выполняет вычисления и проверяет ответ'],
    vals: [['Трудолюбие и профессионализм', 'аккуратно доводит задание до конца, проверяет свою работу'], ['Единство и солидарность', 'работает в паре, помогает товарищу'], ['Справедливость и ответственность', 'честно оценивает свою работу и работу одноклассника'], ['Закон и порядок', 'соблюдает правила урока, бережёт время'], ['Созидание и новаторство', 'ищет удобный, собственный способ решения']],
    fa: ['«Большой палец»', '«Две звезды и пожелание»', '«Смайлик»', '«Светофор»'], fb: 'ФО', desc: 'Дескриптор', pt: 'баллов', total: 'Всего',
    begin: 'Начало урока', middle: 'Середина урока', end: 'Конец урока', recallName: 'Вспомним', newName: 'Новая тема', taskN: (n: number) => `Задание ${n}`, solo: 'индивидуально', pair: 'в парах', breakName: 'Физминутка', checkName: 'Самостоятельная работа',
    t1: '1. Организационный момент.', t1b: 'Приветствие, проверка присутствующих, настрой на совместную работу.', t2: '2. Проверка домашнего задания', t2b: '(взаимопроверка в парах, ответы на доске).', t3: '3. «Мозговой штурм».', oral: 'Устные задания', prev: (t: string) => `(повторение темы «${t}»):`, after: 'Вместе с учениками определяются тема и цель урока.',
    s1: ['Приветствуют учителя, проверяют готовность к уроку.', 'Проверяют домашнюю работу в паре, исправляют ошибки.', 'Выполняют задания устно, по цепочке.', 'Формулируют тему и цель.'], d1: 'вспоминает основные понятия предыдущей темы',
    r: 'Ученики называют формулы и правила, учитель записывает на доске.', noRec: 'Правила прошлого урока повторяются устно.', s2: ['Называют формулы и правила, записывают в тетрадь.'], d2: 'верно называет нужные формулы и правила',
    aimsSoch: ['применяют основные правила тем четверти в простых заданиях.', 'верно решают типовые задачи и записывают решение.', 'самостоятельно выполняют сложные задания и обосновывают решение.'], critSoch: ['применяет формулы и правила тем четверти', 'полно записывает ход решения', 'верно выполняет вычисления и проверяет ответ'], s1b: ['Приветствуют учителя, готовятся к работе.', 'Получают вариант, знакомятся с заданиями.'], lessonNo: 'Урок №', exampleName: 'Разбор примера', exampleDo: 'Разбор примера.', d3b: 'объясняет шаги решения примера', instr: 'Объясняются порядок и время работы, раздаются варианты.', ckBig: 'Ученики самостоятельно выполняют работу в двух вариантах. Учитель следит за временем и порядком.', s7b: ['Самостоятельно выполняют свой вариант.', 'Проверяют и сдают работу.'], byCrit: 'баллы по дескрипторам', explain: 'Объяснение.', s3: ['Вместе с учителем выводят правило, записывают в тетрадь.', 'Разбирают пример по шагам, приводят свой.'], d3: 'знает новое правило и объясняет его на примере', pairFa: '(в парах)', book: 'Новый материал объясняется по учебнику.',
    ws: 'Задания рабочего листа:', help: 'Тем, кому трудно, даёт карточку-опору с правилом.', s4: ['Выполняют задание самостоятельно.', 'Сверяют ответы с образцом, проверяют себя.'], each: (n: number) => `за каждое верно выполненное задание: 1 балл (всего ${n})`, self: 'самооценивание по образцу',
    defend: 'Предлагает обсудить решение в паре; одна пара защищает решение у доски.', s5: ['Обсуждают и решают в паре.', 'Одна пара защищает решение, остальные сравнивают.'], pairB: 'взаимооценивание в паре',
    br: '«Да: руки вверх, нет: приседаем»: учитель называет утверждения по теме.', s6: ['Отвечают движением, верно ли утверждение.'], praise: 'Похвала.',
    ck: 'Самостоятельная работа в двух вариантах, затем взаимопроверка по ответам.', s7: ['Самостоятельно выполняют свой вариант.', 'Обмениваются работами с соседом и проверяют.'], mutual: 'взаимооценивание',
    refl: 'Рефлексия.', sum: 'Подводит итог урока, подсчитывает баллы (ещё 2 балла за активность).', s8: ['Участвуют в рефлексии.', 'Записывают домашнее задание.'],
    site: 'Сайт «Математика»: Сценарий урока', siteF: 'Сайт «Математика»: Формулы', board: 'Доска', sheet: 'Рабочий лист', card: 'Карточка-опора', sticker: 'Стикеры', textbook: 'Учебник', tb7: () => 'Учебник',
    answers: 'Учителю: ответы', noPrint: '(не распечатывать для учеников)', warm: 'Устные задания',
  },
}

/* ---------- tasks and formulas ---------- */
const PAGE = 9700, GREY = '666666', FILL = 'EDEDED'
const C = [2150, 5800, 2800, 2850, 1798], WIDE = C.reduce((a, b) => a + b, 0)
const value = (v: string | number | L, lang: Lang) => (typeof v === 'object' ? v[lang] : String(v))
const statement = (x: Item, lang: Lang) => (x.inline ? rich(x.text[lang]) : run(x.text[lang])) + (x.tex ? run(' ') + omml(x.tex) : '')
const answer = (x: Item, lang: Lang) => (x.answerText ? rich(x.answerText[lang]) : omml(x.answer))
function visual(x: Item, lang: Lang, width: number): string {
  const v = x.visual
  if (!v) return ''
  const rows = v.kind === 'table' ? [v.head, ...v.rows] : [v.labels, v.values], n = rows[0].length, g = Math.floor((width - 400) / n)
  return (v.kind === 'bars' ? p(run(v.title[lang] + (v.unit ? ` (${v.unit[lang]})` : ''), { b: true, size: 10 }), { indent: 400, keep: true }) : '') +
    table(rows.map((r) => r.map((c) => p(run(value(c, lang), { size: 10 }), { align: 'center', after: 20 }))), Array(n).fill(g), { head: true }) + p('', { after: 40 })
}
const tasks = (list: Item[], lang: Lang, width = PAGE, gap = 0, from = 1) =>
  list.map((x, i) => p(run(`${i + from}) `) + statement(x, lang), { indent: 360, hang: 360, before: 30 }) + visual(x, lang, width) + (gap ? p('', { after: gap }) : '')).join('')
const t = (s: string, b = '') => p((b ? run(b + (s ? ' ' : ''), { b: true }) : '') + run(s), { after: 30 })
const ts = (list: string[]) => list.map((x) => t(x)).join('')
const dash = (s: string) => p(run('– ') + rich(s), { indent: 200, hang: 200, after: 30 })
function card(f: Formula, lang: Lang, w: Words, full: boolean): string {
  return p(run(f.title[lang], { b: true }), { before: 40, keep: true }) + block(f.tex) + (full
    ? t(f.explain[lang]) + p(run(f.example.task[lang], { b: true }), { before: 40, keep: true }) + f.example.steps.map(block).join('') + p(run(`${w.answer}: `, { i: true }) + omml(f.example.answer))
    : '')
}
function worked(x: Item, lang: Lang, w: Words): string {
  return p(run(`${w.worked}. `, { b: true }) + statement(x, lang), { before: 60 }) + visual(x, lang, C[1] - 300) + (x.steps ?? []).map(block).join('') + (x.solution ? p(rich(x.solution[lang])) : '') + p(run(`${w.answer}: `, { i: true }) + answer(x, lang))
}

const stagesOf = (s: Scenario) => Object.fromEntries(s.stages.map((x) => [x.key, x])) as Partial<Record<StageKey, Stage>>
/** The worksheet: tasks of the lesson, homework and the two variants on their own pages; no answers. */
function worksheet(s: Scenario, lang: Lang, w: Words): string {
  const st = stagesOf(s), title = (x: string) => p(run(x, { b: true, size: 13 }), { before: 160, line: true, keep: true })
  let b = p(run(`${F[lang].sheet}. ${w.heading}`, { b: true, size: 15 }), { align: 'center' }) + p(run(`${w.name}: ______________________________   ${w.gradeLabel}`), { align: 'center', before: 60, after: 120 })
  if (st.practice?.problems) b += title(w.stage('practice')) + tasks(st.practice.problems, lang)
  b += title(w.homework) + tasks(st.reflect?.homework ?? [], lang)
  for (const [k, v] of (st.check?.variants ?? []).entries()) b += pageBreak + p(run(`${w.stage(st.check?.label ?? 'check')}. ${w.heading}`, { b: true, size: 14 })) + p(run(`${w.variant(k + 1)} · ${w.gradeLabel} · ${st.check!.minutes} ${w.min}`, { color: GREY })) + p(run(`${w.name}: ______________________________`), { before: 60, after: 120 }) + tasks(v, lang, PAGE, 1200)
  return b
}

/** The short-term plan (ҚМЖ / КСП). `k` — the ready objectives of the lesson, when there are any; `n` — the number of the lesson, it varies the methods. */
export function planDocx(s: Scenario, lang: Lang, w: Words, k: (Kmzh & { par: number }) | null = null, n = 0) {
  const f = F[lang], st = stagesOf(s), kz = lang === 'kz' ? k : null, x = s.lesson
  const topic = topicById(s.topic), geo = !!topic && geometrySections.includes(topic.section as never)
  const subject = s.grade < 7 ? f.maths : (x ? x.sub === 'geo' : geo) ? f.geometry : s.grade < 10 ? f.algebra : f.analysis
  const news = (st.new?.formulas?.length ? st.new.formulas : st.recall?.formulas ?? []).map((y) => y.title[lang])
  const soch = x?.kind === 'soch'
  const aims = kz?.aim ?? (soch ? f.aimsSoch : null) ?? f.aims((x?.subTitle ?? s.title)[lang])
  // the objectives come from the calendar plan; their texts are in Kazakh, a Russian plan has the codes
  const goals = x ? (lang === 'kz' && !soch ? x.goals.map(([c, g]) => `${c} ${g}`) : x.goals.length ? [x.goals.map(([c]) => c).join(', ')] : []) : kz?.goals ?? k?.goals.map((g) => g.split(' ')[0]) ?? []
  const fa = (i: number) => f.fa[(n + i) % f.fa.length]
  const H = [4200, 5600, WIDE - 9800]
  const head = (a: string, b: string): Cell[] => [cell(t('', a), { fill: FILL }), cell(b || p(''), { span: 2 })]
  let b = p(run(f.title, { b: true, size: 14 }), { align: 'center', after: 100 })
  b += table([
    head(f.org, ''), head(f.subject, t(subject)), head(f.section, t((x?.sec ?? topic?.title)?.[lang] ?? '')), head(f.teacher, ''), head(f.date, ''),
    [cell(t(String(s.grade), `${f.klass}:`), { fill: FILL }), t('', `${f.present}:`), t('', `${f.absent}:`)],
    head(f.topic, t(w.heading) + (x ? t(`${f.lessonNo} ${x.n}${x.subTitle ? `. ${x.subTitle[lang]}` : ''}`) : '')),
    head(f.goals, goals.length ? ts(goals) : p('', { after: 200 })),
    head(f.aim, t(aims[0], `${f.all}:`) + t(aims[1], `${f.most}:`) + t(aims[2], `${f.some}:`)),
    head(f.criteria, (kz?.criteria ?? (soch ? f.critSoch : f.crit(news))).map((x, i, a) => dash(x + (i === a.length - 1 ? '.' : ';'))).join('')),
    head(f.values, [0, 2].map((i) => f.vals[(n + i) % f.vals.length]).map(([v, x]) => t(`${x}.`, `${v}:`)).join('')),
  ], H)
  b += p(run(f.course, { b: true, size: 12 }), { align: 'center', before: 160, after: 80, keep: true })

  const time = (m: number, name: string, ...more: string[]) => t('', name) + more.map((x) => t(x)).join('') + t(`${m} ${w.min}`)
  const eva = (desc: string, how: string) => t('', `${f.desc}:`) + dash(`${desc}.`) + t(`${how}.`, `${f.fb}:`)
  const W1 = C[1] - 300
  const recall = [st.recall?.rule ? p(rich(st.recall.rule[lang])) : '', ...(st.recall?.formulas ?? []).map((x) => card(x, lang, w, false))].join('')
  const fresh = [st.new?.rule ? p(run(`${w.rule}. `, { b: true }) + rich(st.new.rule[lang])) : '', ...(st.new?.formulas ?? []).map((y) => card(y, lang, w, true)), st.new?.worked ? worked(st.new.worked, lang, w) : ''].join('')
  const all = st.practice?.problems ?? [], one = all.length < 4 ? all : all.slice(0, Math.ceil(all.length / 2)), two = all.slice(one.length)
  const pm = st.practice?.minutes ?? 0, mBreak = two.length ? 2 : 0, m1 = two.length ? Math.ceil((pm - mBreak) / 2) : pm, m2 = pm - mBreak - m1
  const check = st.check?.variants?.[0]?.length ?? 0, big = st.check?.label === 'sor' || st.check?.label === 'soch', total = all.length + check + 2
  const rows: Cell[][] = [
    [time((st.org?.minutes ?? 0) + (st.warmup?.minutes ?? 0), f.begin),
      t(f.t1b, f.t1) + (soch ? '' : t(f.t2b, f.t2)) + (kz?.hook ? t(kz.hook, f.t3) : '') + (st.warmup ? p(run(`${f.oral} `, { b: true }) + run(s.prevTitle ? f.prev(s.prevTitle[lang]) : ''), { after: 30 }) + tasks(st.warmup.problems ?? [], lang, W1) : t(f.instr)) + (soch ? '' : t(f.after)),
      ts(soch ? f.s1b : f.s1), soch ? t('—') : eva(f.d1, fa(0)), t(kz ? f.tb7(kz.par, kz.pages) : f.textbook) + t(f.board) + t(f.site)],
    ...(st.recall ? [[time(st.recall.minutes, f.middle, f.recallName), t(recall ? f.r : f.noRec) + recall, ts(f.s2), eva(f.d2, fa(1)), t(f.board) + t(f.siteF)]] : []),
    ...(st.new ? [[time(st.new.minutes, st.new.label ? f.exampleName : f.newName), p(run(st.new.label ? f.exampleDo : f.explain, { b: true }), { keep: true }) + (fresh || t(f.book)), ts(f.s3), eva(st.new.label ? f.d3b : f.d3, `${fa(2)} ${f.pairFa}`), t(f.textbook) + t(f.site)]] : []),
    ...(one.length ? [[time(m1, f.taskN(1), `(${f.solo})`), t(f.ws) + tasks(one, lang, W1) + t(f.help), ts(f.s4), eva(f.each(one.length), f.self), t(f.sheet) + t(f.card)]] : []),
    ...(two.length ? [[time(mBreak, f.breakName), t(f.br), ts(f.s6), t(f.praise), t('—')], [time(m2, f.taskN(2), `(${f.pair})`), t(f.ws) + tasks(two, lang, W1, 0, one.length + 1) + t(f.defend), ts(f.s5), eva(f.each(two.length), f.pairB), t(f.sheet) + t(f.board)]] : []),
    [time(st.check?.minutes ?? 0, big ? w.stage(st.check!.label!) : f.checkName), t(big ? f.ckBig : f.ck) + (st.check?.variants ?? []).map((v, i) => p(run(w.variant(i + 1), { b: true }), { before: 40, keep: true }) + tasks(v, lang, W1)).join(''), ts(big ? f.s7b : f.s7), eva(f.each(check), big ? f.byCrit : f.mutual), t(f.sheet)],
    [time(st.reflect?.minutes ?? 0, f.end), t(`${w.reflectTitle}: ${w.reflectQ.map((q) => `«${q}»`).join(', ')}.`, f.refl) + t('', `${w.homework}:`) + tasks(st.reflect?.homework ?? [], lang, W1) + t(f.sum), ts(f.s8), t(`${total} ${f.pt}.`, `${f.total}:`) + t(`${fa(3)}.`, `${f.fb}:`), t(f.sheet) + t(f.sticker)],
  ]
  b += table([f.cols.map((x) => cell(p(run(x, { b: true }), { align: 'center' }), { fill: FILL })), ...rows], C, { repeat: true, whole: (i) => i > 1 && i !== 3 && !soch })
  b += sectionEnd(true) + worksheet(s, lang, w)

  const line = (name: string, list: Item[]) => p(run(name, { b: true }), { before: 100, keep: true }) + list.map((x, i) => p(run(`${i + 1}) `) + answer(x, lang), { indent: 360, hang: 360, after: 30 })).join('')
  b += pageBreak + p(run(`${f.answers} `, { b: true, size: 13 }) + run(f.noPrint, { color: GREY }), { after: 80 })
  b += (st.warmup ? line(f.warm, st.warmup.problems ?? []) : '') + (all.length ? line(w.stage('practice'), all) : '') + (st.check?.variants ?? []).map((v, i) => line(`${big ? w.stage(st.check!.label!) : f.checkName}. ${w.variant(i + 1)}`, v)).join('') + line(w.homework, st.reflect?.homework ?? [])
  return docx(b, 11)
}

/** The worksheet alone. */
export const tasksDocx = (s: Scenario, lang: Lang, w: Words) => docx(worksheet(s, lang, w), 12)
