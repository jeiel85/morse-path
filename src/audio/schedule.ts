import type { MorseCode, MorseSignal } from '../core/morse/types'

export interface ScheduledSignal {
  readonly signal: MorseSignal
  readonly atMs: number
}

/**
 * 부호 목록을 재생 시각표로 바꾼다. 표준 간격을 따른다:
 * 점 1, 선 3, 신호 사이 1, 문자 사이 3, 단어 사이 7 (단위: 점 길이).
 * `null`은 단어 간격이다.
 */
export function buildSchedule(codes: readonly (MorseCode | null)[], wpm: number): ScheduledSignal[] {
  const dotMs = 1200 / Math.max(1, wpm)
  const schedule: ScheduledSignal[] = []
  let time = 0
  for (const code of codes) {
    if (code === null) {
      // 앞 문자 뒤에 이미 3이 들어가 있으므로 4를 더해 7을 만든다.
      time += dotMs * 4
      continue
    }
    if (code.length === 0) {
      continue
    }
    for (const signal of code) {
      schedule.push({ signal, atMs: time })
      time += (signal === '-' ? dotMs * 3 : dotMs) + dotMs
    }
    time += dotMs * 2
  }
  return schedule
}
