import { useState, useCallback, useEffect } from 'react'
import { t } from '../../ui/copy'
import type { MorseAlphabet, MorseCode, MorseEntry } from '../../core/morse/types'
import { ENGLISH_MORSE_ENTRIES, HANGUL_MORSE_ENTRIES } from '../../core/morse'
import type { MorseAudio } from '../../audio'
import { isAnswerCorrect } from './answer'

function formatSignals(signals: MorseCode): string {
  return signals.map((signal) => (signal === '-' ? '−' : '·')).join(' ')
}

function getRandomEntry(alphabet: MorseAlphabet): MorseEntry {
  const entries = alphabet === 'hangul' ? HANGUL_MORSE_ENTRIES : ENGLISH_MORSE_ENTRIES
  const index = Math.floor(Math.random() * entries.length)
  const entry = entries[index]
  if (entry === undefined) {
    throw new Error(`No entries for alphabet ${alphabet}`)
  }
  return entry
}

export function PracticePanel({
  alphabet,
  audio,
}: {
  alphabet: MorseAlphabet
  audio: MorseAudio
}) {
  const [current, setCurrent] = useState<MorseEntry>(() => getRandomEntry(alphabet))
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [score, setScore] = useState({ correct: 0, total: 0 })

  const next = useCallback(() => {
    setCurrent(getRandomEntry(alphabet))
    setInput('')
    setFeedback('idle')
  }, [alphabet])

  const replay = useCallback(() => {
    audio.playSequence([current.code])
  }, [audio, current])

  const check = useCallback(() => {
    const answer = input.trim()
    // 빈 입력이나 이미 채점한 문제는 다시 채점하지 않는다(점수 부풀림 방지).
    if (answer === '' || feedback !== 'idle') {
      return
    }
    const isCorrect = isAnswerCorrect(answer, current, alphabet)
    setFeedback(isCorrect ? 'correct' : 'wrong')
    setScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }))
  }, [input, current, alphabet, feedback])

  // 새 문제가 나올 때만 자동 재생한다. 자모 전환 시에는 AppShell이 key로 패널을 새로 만든다.
  useEffect(() => {
    audio.playSequence([current.code])
  }, [audio, current])

  const feedbackText =
    feedback === 'idle'
      ? '\u00A0'
      : feedback === 'correct'
        ? `${t('correct', alphabet)} ${current.symbol} ${t('equals', alphabet)} ${formatSignals(current.code)}`
        : `${t('wrong', alphabet)} ${current.symbol} ${t('equals', alphabet)} ${formatSignals(current.code)}`

  return (
    <section className="feature-panel practice-panel" aria-label={t('practiceTitle', alphabet)}>
      <div className="panel-header">
        <h2>{t('practiceTitle', alphabet)}</h2>
        <p>{t('practiceDescription', alphabet)}</p>
      </div>

      <div className={`practice-card ${feedback}`}>
        <div className="score" aria-live="polite">
          {t('score', alphabet)} {score.correct}/{score.total}
        </div>

        <label htmlFor="practice-input" className="sr-only">
          {t('yourAnswer', alphabet)}
        </label>
        <input
          id="practice-input"
          type="text"
          className="text-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              check()
            }
          }}
          placeholder={t('typeTheCharacter', alphabet)}
          aria-label={t('yourAnswer', alphabet)}
        />

        <div className="feedback" aria-live="polite">
          {feedbackText}
        </div>

        <div className="button-row">
          <button className="btn secondary" onClick={replay}>
            {t('replay', alphabet)}
          </button>
          <button className="btn primary" onClick={check}>
            {t('check', alphabet)}
          </button>
          <button className="btn secondary" onClick={next}>
            {t('next', alphabet)}
          </button>
        </div>
      </div>
    </section>
  )
}
