import { describe, expect, it } from 'vitest'
import { encodeText } from '../src/features/encode/encodeText'

function symbols(text: string, alphabet: 'english' | 'hangul') {
  return encodeText(text, alphabet).map((item) => (item.kind === 'word-gap' ? '/' : item.symbol))
}

describe('encodeText', () => {
  it('turns spaces into a single word gap instead of an unknown symbol', () => {
    const encoded = encodeText('hi  you ', 'english')
    expect(symbols('hi  you ', 'english')).toEqual(['h', 'i', '/', 'y', 'o', 'u'])
    expect(encoded.every((item) => item.kind === 'word-gap' || item.entry !== null)).toBe(true)
  })

  it('encodes every jamo of common Hangul words, including ㅔ', () => {
    const encoded = encodeText('안녕하세요', 'hangul')
    expect(encoded.every((item) => item.kind === 'symbol' && item.entry !== null)).toBe(true)
  })

  it('splits double consonants, compound finals and compound vowels into basic jamo', () => {
    expect(symbols('까', 'hangul')).toEqual(['ㄱ', 'ㄱ', 'ㅏ'])
    expect(symbols('닭', 'hangul')).toEqual(['ㄷ', 'ㅏ', 'ㄹ', 'ㄱ'])
    expect(symbols('과', 'hangul')).toEqual(['ㄱ', 'ㅗ', 'ㅏ'])
    expect(symbols('의', 'hangul')).toEqual(['ㅇ', 'ㅡ', 'ㅣ'])
    expect(symbols('ㅆ', 'hangul')).toEqual(['ㅅ', 'ㅅ'])
    const encoded = encodeText('까닭과 의미', 'hangul')
    expect(encoded.every((item) => item.kind === 'word-gap' || item.entry !== null)).toBe(true)
  })
})
