import { q1 } from './alg10-q1'
import { q2 } from './alg10-q2'
import { q3 } from './alg10-q3'
import { q4 } from './alg10-q4'
import { jointWork } from './joint-work'
import { rational } from './rational'
import { scaleTest } from './scale'
import { trainerSets } from './trainer-sets'
import { triangleLines } from './triangle-lines'
import { l, type Material } from './types'
import { vieta } from './vieta'

export * from './types'

/** Algebra 10 (natural-math stream): all section and quarter summative works of the year. */
export const alg10Summative: Material = {
  id: 'alg10-bzb-tzb',
  title: l('Алгебра және анализ бастамалары — БЖБ және ТЖБ (1–4 тоқсан)', 'Алгебра и начала анализа — СОР и СОЧ (1–4 четверть)'),
  grade: 10, subject: 'algebra', kind: 'summative', author: 'Алдангаров Жүсіп',
  topics: ['other-fn', 'trig-basics', 'inverse-trig', 'trig-equations', 'trig-inequalities', 'probability', 'combinatorics', 'polynomials', 'derivative-rules', 'derivative-apply', 'statistics'],
  book: l('«Алгебра және анализ бастамалары», 10-сынып, ЖМБ, 1–2-бөлім, «Мектеп» баспасы', '«Алгебра и начала анализа», 10 класс, ЕМН, части 1–2, издательство «Мектеп»'),
  intro: l('Барлық тапсырма оқулықтағы жаттығулардың типі бойынша құрастырылды, бірақ сандары мен шарттары өзгертілген. 11 БЖБ, 4 ТЖБ (әрқайсысы 20 балл, 40 минут). Деңгейлер: А — білу мен түсіну, В — қолдану, С — жоғары деңгей дағдылары. Әр жұмыстан кейін мұғалімге арналған жауаптар кілті және ата-анаға арналған рубрика берілген.',
    'Все задания составлены по типам упражнений учебника, но с изменёнными числами и условиями. 11 СОР, 4 СОЧ (по 20 баллов, 40 минут). Уровни: А — знание и понимание, В — применение, С — навыки высокого порядка. К каждой работе — ключ ответов для учителя и рубрика для родителей.'),
  works: [...q1, ...q2, ...q3, ...q4],
}

export const materials: Material[] = [rational, triangleLines, vieta, scaleTest, jointWork, alg10Summative]
export const materialById = (id: string) => [...materials, ...trainerSets].find((m) => m.id === id)
export const materialsForTopic = (topic: string) => materials.filter((m) => m.topics.includes(topic))
export const trainerForTopic = (topic: string) => trainerSets.filter((m) => m.topics.includes(topic))
export const isTrainer = (id: string) => trainerSets.some((m) => m.id === id)
export { generalTest, trainerChapters } from './trainer-sets'
