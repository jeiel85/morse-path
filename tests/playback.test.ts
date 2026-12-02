import { describe, expect, it } from 'vitest'
import { buildSchedule } from '../src/audio/schedule'

describe('buildSchedule', () => {
  // 12 WPM이면 점 길이는 100ms다.
  const WPM = 12

  it('spaces signals by one dot and characters by three dots', () => {
    // 선은 200~500ms, 문자 간격 3점(300ms) 뒤 800ms에 다음 문자가 시작한다.
    expect(buildSchedule([['.', '-'], ['.']], WPM)).toEqual([
      { signal: '.', atMs: 0 },
      { signal: '-', atMs: 200 },
      { signal: '.', atMs: 800 },
    ])
  })

  it('uses a seven-dot gap between words', () => {
    // 첫 점은 100ms에 끝나고, 7점(700ms) 쉰 뒤 800ms에 다음 단어가 시작한다.
    expect(buildSchedule([['.'], null, ['.']], WPM)).toEqual([
      { signal: '.', atMs: 0 },
      { signal: '.', atMs: 800 },
    ])
  })

  it('returns an empty schedule for empty input', () => {
    expect(buildSchedule([], WPM)).toEqual([])
    expect(buildSchedule([[]], WPM)).toEqual([])
  })
})
