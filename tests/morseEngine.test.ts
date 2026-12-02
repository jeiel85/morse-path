import { describe, expect, it } from 'vitest'
import { createMorseEngine } from '../src/core/morse/MorseEngine'
import { ENGLISH_MORSE_ENTRIES, HANGUL_MORSE_ENTRIES, type MorseCode } from '../src/core/morse'

const engine = createMorseEngine()

describe('MorseEngine', () => {
  it('encodes A to dot-dash', () => {
    expect(engine.encode('A', 'english')).toEqual({
      symbol: 'A',
      code: ['.', '-'],
      label: 'A',
    })
  })

  it('encodes lowercase a same as uppercase A', () => {
    expect(engine.encode('a', 'english')).toEqual({
      symbol: 'A',
      code: ['.', '-'],
      label: 'A',
    })
  })

  it('encodes 1 to the correct digit code', () => {
    expect(engine.encode('1', 'english')).toEqual({
      symbol: '1',
      code: ['.', '-', '-', '-', '-'],
      label: '1',
    })
  })

  it('decodes dot-dash to A', () => {
    const result = engine.decode(['.', '-'], 'english')
    expect(result.code).toEqual(['.', '-'])
    expect(result.entry).not.toBeNull()
    expect(result.entry?.symbol).toBe('A')
  })

  it('returns null entry for unknown code', () => {
    expect(engine.decode(['.', '-', '.', '-', '.', '-', '.'], 'english').entry).toBeNull()
  })

  it('encodes hangul consonant ㄱ with the standard code ·−··', () => {
    expect(engine.encode('ㄱ', 'hangul')).toEqual({
      symbol: 'ㄱ',
      code: ['.', '-', '.', '.'],
      label: '기역',
    })
  })

  it.each([
    ['english', ENGLISH_MORSE_ENTRIES],
    ['hangul', HANGUL_MORSE_ENTRIES],
  ] as const)('gives every %s entry a unique code so each one can be decoded', (alphabet, entries) => {
    for (const entry of entries) {
      expect(engine.decode(entry.code, alphabet).entry?.symbol).toBe(entry.symbol)
    }
  })

  it('decodes hangul vowels that previously collided (ㅏ/ㅣ, ㄷ/ㅅ, ㅇ/ㅕ, ㅊ/ㅡ)', () => {
    const cases: Array<[string, MorseCode]> = [
      ['ㅏ', ['.']],
      ['ㅣ', ['.', '.', '-']],
      ['ㄷ', ['-', '.', '.', '.']],
      ['ㅅ', ['-', '-', '.']],
      ['ㅇ', ['-', '.', '-']],
      ['ㅕ', ['.', '.', '.']],
      ['ㅊ', ['-', '.', '-', '.']],
      ['ㅡ', ['-', '.', '.']],
      ['ㅐ', ['-', '-', '.', '-']],
      ['ㅔ', ['-', '.', '-', '-']],
    ]
    for (const [symbol, code] of cases) {
      expect(engine.decode(code, 'hangul').entry?.symbol).toBe(symbol)
    }
  })

  it('builds a tree with dot and dash children at root', () => {
    const tree = engine.getTree('english')
    expect(tree.dot).toBeDefined()
    expect(tree.dash).toBeDefined()
  })

  it('places english entries at correct tree positions', () => {
    const tree = engine.getTree('english')
    expect(tree.dot?.entry?.symbol).toBe('E')
    expect(tree.dash?.entry?.symbol).toBe('T')
    expect(tree.dot?.dash?.entry?.symbol).toBe('A')
    expect(tree.dash?.dot?.entry?.symbol).toBe('N')
  })
})
