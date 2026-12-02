import { describe, expect, it } from 'vitest'
import { isAnswerCorrect } from '../src/features/practice/answer'

describe('isAnswerCorrect', () => {
  it('accepts lowercase answers for English letters', () => {
    expect(isAnswerCorrect('a', { symbol: 'A', code: ['.', '-'] }, 'english')).toBe(true)
    expect(isAnswerCorrect(' A ', { symbol: 'A', code: ['.', '-'] }, 'english')).toBe(true)
  })

  it('rejects a different character', () => {
    expect(isAnswerCorrect('b', { symbol: 'A', code: ['.', '-'] }, 'english')).toBe(false)
    expect(isAnswerCorrect('ㅣ', { symbol: 'ㅏ', code: ['.'] }, 'hangul')).toBe(false)
  })

  it('accepts the exact Hangul jamo', () => {
    expect(isAnswerCorrect('ㅏ', { symbol: 'ㅏ', code: ['.'] }, 'hangul')).toBe(true)
  })
})
