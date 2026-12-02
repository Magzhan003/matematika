/**
 * ЕНТ trainer, section by section in the order of the book, plus a general test over all sections.
 * Only the kinds of tasks follow the book: numbers and wording are new, every variant is generated from its number.
 * Checks: scripts/check-trainer.ts (answers) and scripts/check-options.ts (options differ as values).
 */
import { calculusGens } from '../../lib/trainer/calculus'
import { equationGens } from '../../lib/trainer/equations'
import { expGens, logGens } from '../../lib/trainer/explog'
import { planimetryGens, stereoGens, vectorGens } from '../../lib/trainer/geometry'
import { irrationalGens } from '../../lib/trainer/irrational'
import { makeSet, type TGen } from '../../lib/trainer/kit'
import { progressionGens } from '../../lib/trainer/progressions'
import { algebraicGens, explogSystemGens, functionGens, inequalityGens, modulusGens, numericGens, spaceGens, systemGens, trigIneqGens } from '../../lib/trainer/sections'
import { trigEqGens, trigFormGens } from '../../lib/trainer/trig'
import { wordGens } from '../../lib/trainer/word'
import { complexGens, countGens, fnMoreGens, literacyGens, numberGens, paramGens, rightTrigGens } from '../../lib/trainer/more'
import { l, type L, type Material } from './types'

const SIZE = 20
const only = (gens: TGen[], ...ids: string[]) => {
  const out = gens.filter((g) => ids.includes(g.id))
  if (out.length !== ids.length) throw new Error(`unknown task type in ${ids.join(', ')}`)
  return out
}
const but = (gens: TGen[], ...ids: string[]) => gens.filter((g) => !ids.includes(g.id))

export type TrainerSection = { id: string; par: string; title: L; topics: string[]; gens: TGen[]; subject?: Material['subject'] }
export type TrainerChapter = { n: string; title: L; sections: TrainerSection[] }
const s = (id: string, par: string, kz: string, ru: string, topics: string[], gens: TGen[], subject?: Material['subject']): TrainerSection => ({ id, par, title: l(kz, ru), topics, gens, subject })

const IRR = ['combine-roots', 'rationalize', 'square-of-sum', 'cube-roots']
const LOGEQ = ['log-linear-eq', 'log-sum-eq', 'log-quadratic', 'log-int-count']
export const trainerChapters: TrainerChapter[] = [
  { n: 'I', title: l('Рационал функциялар', 'Рациональные функции'), sections: [
    s('tr-1-1', '§1', 'Сандық өрнектерді түрлендіру', 'Числовые выражения', ['fractions', 'powers'], numericGens),
    s('tr-1-2', '§2', 'Рационал алгебралық өрнектер', 'Рациональные алгебраические выражения', ['polynomials', 'short-mult', 'alg-fractions'], algebraicGens),
    s('tr-1-3', '§3', 'Рационал теңдеулер', 'Рациональные уравнения', ['linear-eq', 'quadratic'], but(equationGens, 'linear-system', 'symmetric-system')),
    s('tr-1-4', '§4', 'Теңдеулер жүйелері', 'Системы уравнений', ['linear-eq'], [...only(equationGens, 'linear-system', 'symmetric-system'), ...systemGens]),
    s('tr-1-5', '§5', 'Рационал теңсіздіктер', 'Рациональные неравенства', ['inequalities'], inequalityGens),
    s('tr-1-6', '§6–7', 'Модулі бар теңдеулер мен теңсіздіктер', 'Уравнения и неравенства с модулем', ['linear-eq', 'inequalities'], modulusGens),
  ] },
  { n: 'II', title: l('Иррационал функциялар', 'Иррациональные функции'), sections: [
    s('tr-2-1', '§1', 'Иррационал өрнектер', 'Иррациональные выражения', ['roots'], only(irrationalGens, ...IRR)),
    s('tr-2-2', '§2–4', 'Иррационал теңдеулер, жүйелер, теңсіздіктер', 'Иррациональные уравнения, системы, неравенства', ['roots'], but(irrationalGens, ...IRR)),
  ] },
  { n: 'III', title: l('Көрсеткіштік және логарифмдік функциялар', 'Показательная и логарифмическая функции'), sections: [
    s('tr-3-1', '§1–2', 'Көрсеткіштік теңдеулер мен теңсіздіктер', 'Показательные уравнения и неравенства', ['exp-fn'], expGens),
    s('tr-3-3', '§3', 'Логарифмдік өрнектер', 'Логарифмические выражения', ['log-props'], but(logGens, ...LOGEQ)),
    s('tr-3-4', '§4–5', 'Логарифмдік теңдеулер мен теңсіздіктер', 'Логарифмические уравнения и неравенства', ['log-eq'], only(logGens, ...LOGEQ)),
    s('tr-3-6', '§6', 'Көрсеткіштік және логарифмдік жүйелер', 'Показательные и логарифмические системы', ['log-eq', 'exp-fn'], explogSystemGens),
  ] },
  { n: 'IV', title: l('Тригонометриялық функциялар', 'Тригонометрические функции'), sections: [
    s('tr-4-1', '§1', 'Тригонометриялық түрлендірулер', 'Тригонометрические преобразования', ['trig-identities', 'trig-reduction', 'trig-addition', 'trig-double', 'trig-basics'], [...trigFormGens, ...rightTrigGens]),
    s('tr-4-2', '§2', 'Тригонометриялық теңдеулер', 'Тригонометрические уравнения', ['trig-equations'], trigEqGens),
    s('tr-4-3', '§3', 'Тригонометриялық теңсіздіктер', 'Тригонометрические неравенства', ['trig-inequalities'], trigIneqGens),
  ] },
  { n: 'V', title: l('Прогрессиялар', 'Прогрессии'), sections: [
    s('tr-5-1', '§1', 'Арифметикалық прогрессия', 'Арифметическая прогрессия', ['arith-prog'], only(progressionGens, 'ap-term', 'ap-two-terms', 'ap-sum', 'ap-which-n', 'multiples-sum')),
    s('tr-5-2', '§2', 'Геометриялық прогрессия', 'Геометрическая прогрессия', ['geom-prog'], only(progressionGens, 'gp-term', 'gp-sum', 'gp-infinite', 'gp-two-terms')),
  ] },
  { n: 'VI', title: l('Мәтіндік есептер', 'Текстовые задачи'), sections: [
    s('tr-6-1', '', 'Мәтіндік есептер', 'Текстовые задачи', ['word-problems', 'percents', 'proportions'], wordGens),
  ] },
  { n: 'VII', title: l('Анализ бастамалары', 'Начала анализа'), sections: [
    s('tr-7-1', '§1', 'Функция және оның қасиеттері', 'Функция и её свойства', ['other-fn', 'quadratic-fn', 'linear-fn'], [...functionGens, ...fnMoreGens]),
    s('tr-7-2', '§2', 'Функцияларды дифференциалдау', 'Дифференцирование функций', ['derivative-table', 'derivative-rules'], only(calculusGens, 'derivative-at', 'derivative-chain', 'motion')),
    s('tr-7-3', '§3–4', 'Туындыны қолдану. Жанама', 'Применение производной. Касательная', ['derivative-apply'], only(calculusGens, 'tangent', 'extremum', 'segment-max', 'decreasing')),
    s('tr-7-5', '§5', 'Алғашқы функция және интеграл', 'Первообразная и интеграл', ['antiderivatives', 'integrals', 'integrals-table'], only(calculusGens, 'antiderivative', 'integral', 'parabola-area')),
  ] },
  { n: 'VIII', title: l('Планиметрия', 'Планиметрия'), sections: [
    s('tr-8-1', '§1', 'Үшбұрыштар', 'Треугольники', ['triangles', 'right-triangle', 'triangle-area'], only(planimetryGens, 'right-triangle', 'area-angle', 'cosine-law', 'triangle-circles'), 'geometry'),
    s('tr-8-2', '§2', 'Төртбұрыштар және көпбұрыштар', 'Четырёхугольники и многоугольники', ['quadrilaterals', 'polygons'], only(planimetryGens, 'rhombus', 'trapezoid', 'polygon'), 'geometry'),
    s('tr-8-3', '§3', 'Шеңбер және дөңгелек', 'Окружность и круг', ['circle'], only(planimetryGens, 'circle'), 'geometry'),
  ] },
  { n: 'IX', title: l('Стереометрия', 'Стереометрия'), sections: [
    s('tr-9-1', '§1', 'Кеңістіктегі қашықтықтар мен бұрыштар', 'Расстояния и углы в пространстве', ['prisms', 'pyramids'], spaceGens, 'geometry'),
    s('tr-9-2', '§2', 'Көпжақтар', 'Многогранники', ['prisms', 'pyramids'], only(stereoGens, 'box', 'cube', 'pyramid'), 'geometry'),
    s('tr-9-3', '§3', 'Айналу денелері', 'Тела вращения', ['bodies-rotation'], only(stereoGens, 'cylinder', 'cone', 'sphere'), 'geometry'),
  ] },
  { n: 'X', title: l('Координаттар және векторлар', 'Координаты и векторы'), sections: [
    s('tr-10-1', '§1', 'Декарттық координаттар', 'Декартовы координаты', ['coord-plane'], only(vectorGens, 'distance', 'midpoint', 'circle-equation', 'space-distance'), 'geometry'),
    s('tr-10-2', '§2', 'Векторлар', 'Векторы', ['vectors'], only(vectorGens, 'dot', 'perpendicular', 'vector-length'), 'geometry'),
  ] },
  { n: 'XI', title: l('Сандар, параметр, комплекс сандар', 'Числа, параметры, комплексные числа'), sections: [
    s('tr-11-1', '§1', 'Сандардың қасиеттері. ЕҮОБ, ЕКОЕ', 'Свойства чисел. НОД, НОК', ['divisibility', 'proportions'], numberGens),
    s('tr-11-2', '§2', 'Параметрі бар теңдеулер мен теңсіздіктер', 'Уравнения и неравенства с параметром', ['quadratic', 'inequalities'], paramGens),
    s('tr-11-3', '§3', 'Комплекс сандар', 'Комплексные числа', ['complex'], complexGens),
  ] },
  { n: 'XII', title: l('Комбинаторика, ықтималдық, статистика. Математикалық сауаттылық', 'Комбинаторика, вероятность, статистика. Математическая грамотность'), sections: [
    s('tr-12-1', '§1', 'Комбинаторика, ықтималдық, статистика', 'Комбинаторика, вероятность, статистика', ['combinatorics', 'probability', 'statistics'], countGens),
    s('tr-12-2', '§2', 'Логикалық есептер, шифрлар, фигуралар', 'Логические задачи, шифры, фигуры', ['literacy'], literacyGens),
  ] },
]
const all = trainerChapters.flatMap((c) => c.sections.map((x) => ({ c, x })))

const sectionTests: Material[] = all.map(({ c, x }) => ({
  id: x.id, title: x.title, grade: 'ent', subject: x.subject ?? 'algebra', kind: 'test', topics: x.topics, minutes: 40, scale: [18, 14, 10],
  source: l(`${c.n} тарау${x.par ? `, ${x.par}` : ''}`, `Глава ${c.n}${x.par ? `, ${x.par}` : ''}`),
  gen: (seed: number) => makeSet(x.gens, seed, SIZE), mcq: makeSet(x.gens, 1, SIZE), gens: x.gens.length,
}))

/** One question from every section, in the order of the book. */
const general = (seed: number) => all.flatMap(({ x }, i) => makeSet(x.gens, seed * 101 + i, 1))
export const generalTest: Material = {
  id: 'tr-general', title: l('Жалпы тест: барлық тараулар', 'Общий тест: все главы'), grade: 'ent', subject: 'algebra', kind: 'test', topics: [], minutes: 60,
  scale: [Math.round(all.length * 0.9), Math.round(all.length * 0.7), Math.round(all.length * 0.5)],
  source: l('Әр бөлімнен бір есеп', 'По одной задаче из каждого раздела'), gen: general, mcq: general(1), gens: 1,
}
export const trainerSets: Material[] = [...sectionTests, generalTest]
