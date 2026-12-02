import type { MorseAlphabet, MorseEntry } from '../../core/morse/types'
import { createMorseEngine } from '../../core/morse/MorseEngine'
import { createHangulComposer, splitCompoundJamo } from '../../core/hangul'

const engine = createMorseEngine()
const hangulComposer = createHangulComposer()

export type EncodedChar =
  | { readonly kind: 'symbol'; readonly symbol: string; readonly entry: MorseEntry | null }
  | { readonly kind: 'word-gap' }

export function encodeText(text: string, alphabet: MorseAlphabet): EncodedChar[] {
  const result: EncodedChar[] = []

  for (const char of text) {
    if (/\s/.test(char)) {
      // 연속 공백은 단어 간격 하나로 본다.
      if (result.length > 0 && result[result.length - 1]?.kind !== 'word-gap') {
        result.push({ kind: 'word-gap' })
      }
      continue
    }

    if (alphabet === 'hangul') {
      const decomposed = hangulComposer.decompose(char)
      const jamos = decomposed === null
        ? [char]
        : [decomposed.initial, decomposed.medial, ...(decomposed.final === undefined ? [] : [decomposed.final])]
      for (const jamo of jamos.flatMap((j) => splitCompoundJamo(j))) {
        result.push({ kind: 'symbol', symbol: jamo, entry: engine.encode(jamo, 'hangul') })
      }
      continue
    }

    result.push({ kind: 'symbol', symbol: char, entry: engine.encode(char, alphabet) })
  }

  if (result[result.length - 1]?.kind === 'word-gap') {
    result.pop()
  }
  return result
}
