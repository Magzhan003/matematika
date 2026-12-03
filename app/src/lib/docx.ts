/**
 * Word files (.docx) without a library: paragraphs, lists, tables and real Word formulas (OMML made from KaTeX's MathML),
 * so a teacher can edit both the text and the formulas.
 */
import katex from 'katex'
import { blocked } from './demo'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')

/* ---------- formulas: MathML → OMML ---------- */
/** Word draws fractions inside a line of text very small: there their parts get a bigger font. */
let inLine = false, depth = 0
const rp = () => `<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/>${inLine && depth === 1 ? '<w:sz w:val="30"/><w:szCs w:val="30"/>' : ''}</w:rPr>`
const mrun = (t: string, kind: 'i' | 'p' | 'text' = 'i') => (t ? `<m:r>${kind === 'i' ? '' : `<m:rPr>${kind === 'text' ? '<m:nor/>' : '<m:sty m:val="p"/>'}</m:rPr>`}${rp()}<m:t xml:space="preserve">${esc(t)}</m:t></m:r>` : '')
const DOUBLE: Record<string, string> = { Z: 'ℤ', R: 'ℝ', N: 'ℕ', Q: 'ℚ', C: 'ℂ' }
const NARY = '∫∑∏∬∮'
const tag = (e: Element) => e.tagName.toLowerCase()
const kids = (e: Element): Element[] => [...e.children].filter((c) => tag(c) !== 'annotation')
const text = (e: Element) => (e.textContent ?? '').replace(/[⁡​]/g, '')
const isFence = (e?: Element) => !!e && tag(e) === 'mo' && e.getAttribute('fence') === 'true'
/** A row of one child (KaTeX wraps a lot) is the child itself. */
const bare = (e: Element): Element => { let x = e; while (['mrow', 'mstyle', 'mpadded'].includes(tag(x)) && kids(x).length === 1) x = kids(x)[0]; return x }
const naryOf = (e: Element): { op: string; sub?: Element; sup?: Element } | null => {
  const t = tag(e), c = kids(e), op = c[0] ? text(bare(c[0])) : ''
  if (['msub', 'msup', 'msubsup', 'munder', 'mover', 'munderover'].includes(t) && op.length === 1 && NARY.includes(op)) return { op, sub: t === 'msup' || t === 'mover' ? undefined : c[1], sup: t === 'msup' || t === 'mover' ? c[1] : c[2] }
  return tag(e) === 'mo' && text(e).length === 1 && NARY.includes(text(e)) ? { op: text(e) } : null
}
function row(list: Element[]): string {
  let out = ''
  for (let i = 0; i < list.length; i++) {
    const e = list[i], n = naryOf(e)
    if (n) {      // the integrand goes inside the sign, up to the next = or the end
      let j = i + 1
      while (j < list.length && !(tag(list[j]) === 'mo' && /^[=<>≤≥]$/.test(text(list[j])))) j++
      out += `<m:nary><m:naryPr><m:chr m:val="${n.op}"/><m:limLoc m:val="${NARY.indexOf(n.op) === 0 ? 'subSup' : 'undOvr'}"/>${n.sub ? '' : '<m:subHide m:val="1"/>'}${n.sup ? '' : '<m:supHide m:val="1"/>'}</m:naryPr><m:sub>${n.sub ? conv(n.sub) : ''}</m:sub><m:sup>${n.sup ? conv(n.sup) : ''}</m:sup><m:e>${row(list.slice(i + 1, j))}</m:e></m:nary>`
      i = j - 1
      continue
    }
    // a decimal number comes in pieces (0 , 7): keep it in one run
    if (tag(e) === 'mn') {
      let s = text(e)
      while (list[i + 2] && text(list[i + 1]) === ',' && tag(bare(list[i + 1])) === 'mo' && tag(list[i + 2]) === 'mn') { s += ',' + text(list[i + 2]); i += 2 }
      out += mrun(s, 'p')
      continue
    }
    // a thin space between the name of a function and its argument: sin α
    if (tag(e) === 'mo' && e.textContent === '\u2061') { if (list[i + 1] && !isFence(list[i + 1]) && !/^\(/.test(text(list[i + 1]))) out += mrun('\u2009', 'text'); continue }
    // …and between a factor and the name of a function: 2 sin α cos α
    if (i && list[i + 1]?.textContent === '⁡' && tag(list[i - 1]) !== 'mo') out += mrun(' ', 'text')
    // { of a system: nothing closes it
    if (isFence(e) && text(e) === '{' && list[i + 1] && tag(bare(list[i + 1])) === 'mtable') { out += `<m:d><m:dPr><m:begChr m:val="{"/><m:endChr m:val=""/></m:dPr><m:e>${conv(list[i + 1])}</m:e></m:d>`; i++; if (isFence(list[i + 1]) && text(list[i + 1]) === '') i++; continue }
    // (…) with stretchy brackets
    if (isFence(e) && list.length > 1) {
      let j = i + 1
      while (j < list.length && !isFence(list[j])) j++
      if (j < list.length && !(text(e) === '' && text(list[j]) === '')) {
        out += `<m:d><m:dPr><m:begChr m:val="${esc(text(e))}"/><m:endChr m:val="${esc(text(list[j]))}"/></m:dPr><m:e>${row(list.slice(i + 1, j))}</m:e></m:d>`
        i = j
        continue
      }
    }
    out += conv(e)
  }
  return out
}
function conv(e: Element): string {
  const c = kids(e)
  switch (tag(e)) {
    case 'math': case 'semantics': case 'mrow': case 'mstyle': case 'mpadded': case 'menclose': case 'mtd': return row(c)
    case 'mi': { const t = text(e), v = e.getAttribute('mathvariant'); return v === 'double-struck' ? mrun(DOUBLE[t] ?? t, 'p') : mrun(t, v === 'normal' || t.length > 1 ? 'p' : 'i') }
    case 'mn': return mrun(text(e), 'p')
    case 'mo': return mrun(text(e).replace('∣', '|'), 'p')
    case 'mtext': return mrun((e.textContent ?? '').replace(/ /g, ' '), 'text')
    case 'mspace': return parseFloat(e.getAttribute('width') ?? '0') > 0.2 ? mrun(' ', 'text') : ''
    case 'mfrac': { depth++; const f = `<m:f>${e.getAttribute('linethickness') === '0px' ? '<m:fPr><m:type m:val="noBar"/></m:fPr>' : ''}<m:num>${conv(c[0])}</m:num><m:den>${conv(c[1])}</m:den></m:f>`; depth--; return f }
    case 'msqrt': return `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${row(c)}</m:e></m:rad>`
    case 'mroot': return `<m:rad><m:deg>${conv(c[1])}</m:deg><m:e>${conv(c[0])}</m:e></m:rad>`
    case 'msup': return `<m:sSup><m:e>${conv(c[0])}</m:e><m:sup>${conv(c[1])}</m:sup></m:sSup>`
    case 'msub': return `<m:sSub><m:e>${conv(c[0])}</m:e><m:sub>${conv(c[1])}</m:sub></m:sSub>`
    case 'msubsup': return `<m:sSubSup><m:e>${conv(c[0])}</m:e><m:sub>${conv(c[1])}</m:sub><m:sup>${conv(c[2])}</m:sup></m:sSubSup>`
    case 'mover': {
      const a = text(c[1])
      if (/^[→⃗]$/.test(a)) return `<m:acc><m:accPr><m:chr m:val="⃗"/></m:accPr><m:e>${conv(c[0])}</m:e></m:acc>`
      if (/^[ˉ‾¯]$/.test(a)) return `<m:bar><m:barPr><m:pos m:val="top"/></m:barPr><m:e>${conv(c[0])}</m:e></m:bar>`
      return `<m:limUpp><m:e>${conv(c[0])}</m:e><m:lim>${conv(c[1])}</m:lim></m:limUpp>`
    }
    case 'munder': return text(c[1]) === '⏟' ? `<m:groupChr><m:groupChrPr><m:chr m:val="⏟"/><m:pos m:val="bot"/></m:groupChrPr><m:e>${conv(c[0])}</m:e></m:groupChr>` : `<m:limLow><m:e>${conv(c[0])}</m:e><m:lim>${conv(c[1])}</m:lim></m:limLow>`
    case 'munderover': return `<m:limUpp><m:e><m:limLow><m:e>${conv(c[0])}</m:e><m:lim>${conv(c[1])}</m:lim></m:limLow></m:e><m:lim>${conv(c[2])}</m:lim></m:limUpp>`
    case 'mtable': { const rows = c.map((r) => kids(r)), n = Math.max(1, ...rows.map((r) => r.length)); return `<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="${n}"/><m:mcJc m:val="left"/></m:mcPr></m:mc></m:mcs></m:mPr>${rows.map((r) => `<m:mr>${Array.from({ length: n }, (_, i) => `<m:e>${r[i] ? conv(r[i]) : ''}</m:e>`).join('')}</m:mr>`).join('')}</m:m>` }
    default: return c.length ? row(c) : mrun(text(e))
  }
}
/** A formula as a Word equation. */
export function omml(tex: string, line = true): string {
  inLine = line; depth = 0
  const html = katex.renderToString(tex, { output: 'mathml', throwOnError: false, strict: 'ignore' })
  const math = new DOMParser().parseFromString(html, 'text/html').querySelector('math')
  return math ? `<m:oMath>${conv(math)}</m:oMath>` : run(tex)
}

/* ---------- text ---------- */
type Style = { b?: boolean; i?: boolean; size?: number; color?: string }
export function run(t: string, s: Style = {}): string {
  return t ? `<w:r><w:rPr>${s.b ? '<w:b/>' : ''}${s.i ? '<w:i/>' : ''}${s.color ? `<w:color w:val="${s.color}"/>` : ''}${s.size ? `<w:sz w:val="${s.size * 2}"/><w:szCs w:val="${s.size * 2}"/>` : ''}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>` : ''
}
/** Text with $formulas$ and **bold** parts. */
export const rich = (t: string, s: Style = {}) => t.split(/(\$[^$]+\$)/g).map((p) => (p.length > 1 && p.startsWith('$') && p.endsWith('$') ? omml(p.slice(1, -1)) : p.split(/(\*\*[^*]+\*\*)/g).map((x) => (x.startsWith('**') ? run(x.slice(2, -2), { ...s, b: true }) : run(x, s))).join(''))).join('')
type Par = { align?: 'center' | 'right'; before?: number; after?: number; indent?: number; hang?: number; keep?: boolean; line?: boolean; tab?: number }
export function p(inner: string, o: Par = {}): string {
  return `<w:p><w:pPr>${o.keep ? '<w:keepNext/>' : ''}${o.line ? '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="C9952F"/></w:pBdr>' : ''}${o.tab ? `<w:tabs><w:tab w:val="right" w:pos="${o.tab}"/></w:tabs>` : ''}<w:spacing w:before="${o.before ?? 0}" w:after="${o.after ?? 60}"/>${o.indent ? `<w:ind w:left="${o.indent}"${o.hang ? ` w:hanging="${o.hang}"` : ''}/>` : ''}${o.align ? `<w:jc w:val="${o.align}"/>` : ''}</w:pPr>${inner}</w:p>`
}
export const tab = '<w:r><w:tab/></w:r>'
/** A formula on its own line. */
export const block = (tex: string) => `<w:p><w:pPr><w:spacing w:before="40" w:after="80"/></w:pPr><m:oMathPara>${omml(tex, false)}</m:oMathPara></w:p>`
/** A cell: ready paragraphs, or the same with a fill or a span over several columns. */
export type Cell = string | { body: string; fill?: string; span?: number }
export const cell = (body: string, o: { fill?: string; span?: number } = {}): Cell => ({ body, ...o })
/** A table; `grid` — widths in twentieths of a point; `repeat` — the first row is repeated on every page; `whole` — rows that are not split between pages. */
export function table(rows: Cell[][], grid: number[], o: { border?: boolean; head?: boolean; repeat?: boolean; whole?: (row: number) => boolean } = {}): string {
  const tr = (r: Cell[], i: number) => {
    let k = 0
    return `<w:tr>${o.repeat && i === 0 ? '<w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>' : o.whole?.(i) ? '<w:trPr><w:cantSplit/></w:trPr>' : ''}${r.map((x) => {
      const c = typeof x === 'string' ? { body: x } as { body: string; fill?: string; span?: number } : x, n = c.span ?? 1, w = grid.slice(k, k + n).reduce((a, b) => a + b, 0), fill = c.fill ?? (o.head && i === 0 ? 'F3EAD3' : '')
      k += n
      return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${n > 1 ? `<w:gridSpan w:val="${n}"/>` : ''}${fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : ''}</w:tcPr>${c.body || p('')}</w:tc>`
    }).join('')}</w:tr>`
  }
  const side = (n: string) => `<w:${n} w:val="${o.border === false ? 'nil' : 'single'}" w:sz="4" w:space="0" w:color="999999"/>`
  return `<w:tbl><w:tblPr><w:tblW w:w="${grid.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(side).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${grid.map((g) => `<w:gridCol w:w="${g}"/>`).join('')}</w:tblGrid>${rows.map(tr).join('')}</w:tbl>`
}

/* ---------- the file ---------- */
export const pageBreak = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'
const sect = (landscape: boolean) => `<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:type w:val="nextPage"/>${landscape ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="400" w:footer="300" w:gutter="0"/>' : '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1134" w:header="500" w:footer="500" w:gutter="0"/>'}</w:sectPr>`
/** Ends a part of the document with its own page orientation; what follows starts on a new page. */
export const sectionEnd = (landscape: boolean) => `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>${sect(landscape)}</w:pPr></w:p>`
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc32 = (d: Uint8Array) => { let c = 0xffffffff; for (const b of d) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
/** A zip archive without compression (docx is a zip). */
function zip(files: [string, string][]): Uint8Array<ArrayBuffer> {
  const enc = new TextEncoder(), parts: Uint8Array[] = [], dir: Uint8Array[] = []
  let at = 0
  for (const [name, body] of files) {
    const n = enc.encode(name), d = enc.encode(body), crc = crc32(d), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46))
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(12, 0x5921, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true)
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(14, 0x5921, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, at, true)
    parts.push(new Uint8Array(h.buffer), n, d); dir.push(new Uint8Array(c.buffer), n); at += 30 + n.length + d.length
  }
  const size = dir.reduce((a, b) => a + b.length, 0), end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true)
  const all = [...parts, ...dir, new Uint8Array(end.buffer)], out = new Uint8Array(all.reduce((a, b) => a + b.length, 0))
  let o = 0
  for (const x of all) { out.set(x, o); o += x.length }
  return out
}
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
/** The whole .docx: A4, Times New Roman, page numbers; the last part is portrait. */
export function docx(body: string, size = 12): Uint8Array<ArrayBuffer> {
  const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', CT = 'application/vnd.openxmlformats-officedocument.wordprocessingml'
  return zip([
    ['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${CT}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${CT}.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="${CT}.footer+xml"/></Types>`],
    ['_rels/.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/_rels/document.xml.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${REL}/footer" Target="footer1.xml"/></Relationships>`],
    ['word/styles.xml', `${HEAD}<w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="${size * 2}"/><w:szCs w:val="${size * 2}"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`],
    ['word/footer1.xml', `${HEAD}<w:ftr ${ns}><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`],
    ['word/document.xml', `${HEAD}<w:document ${ns}><w:body>${body}${sect(false)}</w:body></w:document>`],
  ])
}
export function download(bytes: Uint8Array<ArrayBuffer>, name: string) {
  if (blocked()) return
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }))
  a.href = url; a.download = name.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim()
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000)
}
