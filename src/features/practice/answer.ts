import type { MorseAlphabet, MorseEntry } from '../../core/morse/types'

/** 연습 모드 답을 채점한다. 영문은 대소문자를 구분하지 않는다. */
export function isAnswerCorrect(answer: string, entry: MorseEntry, alphabet: MorseAlphabet): boolean {
  const normalized = answer.trim()
  return alphabet === 'english'
    ? normalized.toUpperCase() === entry.symbol.toUpperCase()
    : normalized === entry.symbol
}
