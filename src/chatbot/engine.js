import { PHRASES, SYNONYMS, STOPWORDS, SOFT_TOKENS } from './synonyms.js'

// Score needed to answer directly, and the lower band where we ask "did you mean…?"
const ANSWER_SCORE = 0.6
const ANSWER_RECALL = 0.5
const CLARIFY_SCORE = 0.32
const CLARIFY_RECALL = 0.3

const stem = (w) => {
  if (w.length <= 3 || /\d/.test(w)) return w
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y'
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3)
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2)
  if (/(s|x|z|ch|sh)es$/.test(w)) return w.slice(0, -2)
  if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

const synonymOf = new Map()
for (const [canonical, words] of Object.entries(SYNONYMS)) {
  for (const w of [canonical, ...words]) {
    synonymOf.set(w, canonical)
    synonymOf.set(stem(w), canonical)
  }
}

const isStopword = (w) => STOPWORDS.has(w) || STOPWORDS.has(stem(w))
const canonical = (w) => synonymOf.get(w) ?? synonymOf.get(stem(w)) ?? stem(w)

const splitWords = (text) => {
  let s = ` ${String(text).toLowerCase()} `
    .replace(/['’`]/g, '')
    .replace(/₹/g, ' rupees ')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
  for (const [re, replacement] of PHRASES) s = s.replace(re, ` ${replacement} `)
  return s.split(/\s+/).filter(Boolean)
}

const editDistance = (a, b, max) => {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      rowMin = Math.min(rowMin, cur[j])
    }
    if (rowMin > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

const unique = (arr) => [...new Set(arr)]

const dropSoftTokens = (tokens) =>
  tokens.some((t) => !SOFT_TOKENS.has(t)) ? tokens.filter((t) => !SOFT_TOKENS.has(t)) : tokens

const indexTokens = (text) =>
  dropSoftTokens(unique(splitWords(text).filter((w) => !isStopword(w)).map(canonical).filter((t) => !isStopword(t))))

export function createEngine(entries) {
  const byId = new Map(entries.map((e) => [e.id, e]))
  // Strict variants (e.g. apartment names) only count when every one of their words is asked.
  const toVariants = (questions, strict) =>
    unique(questions)
      .map((q) => indexTokens(q))
      .filter((v) => v.length)
      .map((v) => Object.assign(new Set(v), { strict }))
  const docs = entries.map((entry) => ({
    entry,
    variants: [
      ...toVariants([entry.label, ...entry.questions], false),
      ...toVariants(entry.strictQuestions ?? [], true),
    ],
  }))

  const df = new Map()
  for (const { variants } of docs) {
    const all = new Set(variants.flatMap((v) => [...v]))
    for (const t of all) df.set(t, (df.get(t) ?? 0) + 1)
  }
  const idf = new Map([...df].map(([t, n]) => [t, Math.log(1 + docs.length / n)]))
  const unknownWeight = Math.max(...idf.values())
  const weight = (t) => idf.get(t) ?? unknownWeight

  // Words we can correct typos towards: everything indexed plus every synonym spelling.
  const vocabulary = unique([...idf.keys(), ...synonymOf.keys()]).filter((w) => w.length >= 4 && !/\d/.test(w))

  const correctTypo = (word) => {
    if (word.length < 5 || /\d/.test(word) || synonymOf.has(word) || idf.has(stem(word))) return word
    const max = word.length >= 8 ? 2 : 1
    let best = null
    let bestDist = max + 1
    for (const v of vocabulary) {
      if (v[0] !== word[0]) continue
      const d = editDistance(word, v, max)
      if (d < bestDist) {
        best = v
        bestDist = d
      }
    }
    return best ?? word
  }

  const queryTokens = (text) =>
    dropSoftTokens(
      unique(
        splitWords(text)
          .filter((w) => !isStopword(w))
          .map((w) => canonical(correctTypo(w)))
          .filter((t) => !isStopword(t)),
      ),
    )

  const rank = (tokens) => {
    const total = tokens.reduce((sum, t) => sum + weight(t), 0)
    return docs
      .map(({ entry, variants }) => {
        let best = { score: 0, recall: 0 }
        for (const v of variants) {
          let matched = 0
          let hits = 0
          for (const t of tokens) {
            if (v.has(t)) {
              matched += weight(t)
              hits++
            }
          }
          if (!matched || (v.strict && hits < v.size)) continue
          let size = 0
          for (const t of v) size += weight(t)
          const recall = matched / total
          const score = 0.75 * recall + 0.25 * (matched / size)
          if (score > best.score) best = { score, recall }
        }
        return { entry, ...best, score: best.score + (entry.priority ?? 0) * 0.01 }
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
  }

  const ask = (text) => {
    const tokens = queryTokens(text)
    if (!tokens.length) return { type: 'empty', tokens }
    const ranked = rank(tokens)
    const [top] = ranked
    if (top && top.score >= ANSWER_SCORE && top.recall >= ANSWER_RECALL) {
      return { type: 'answer', entry: top.entry, score: top.score, tokens }
    }
    const close = ranked.filter((r) => r.score >= CLARIFY_SCORE && r.recall >= CLARIFY_RECALL).slice(0, 3)
    if (close.length) return { type: 'clarify', suggestions: close.map((r) => r.entry), score: top.score, tokens }
    return { type: 'fallback', score: top?.score ?? 0, tokens }
  }

  return { ask, get: (id) => byId.get(id), tokens: queryTokens }
}
