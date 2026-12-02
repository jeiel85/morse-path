import { useState, useCallback, useEffect, useRef } from 'react'
import { t } from '../../ui/copy'
import type { MorseAlphabet, MorseCode } from '../../core/morse/types'
import { createMorseEngine } from '../../core/morse/MorseEngine'
import type { MorseAudio } from '../../audio'
import { isShortcutBlocked } from '../../ui/keyboard'

const engine = createMorseEngine()

const DASH_THRESHOLD_MS = 250

function formatSignals(signals: MorseCode): string {
  return signals.map((signal) => (signal === '-' ? '−' : '·')).join(' ')
}

export function KeyerPanel({
  alphabet,
  audio,
  wpm = 15,
}: {
  alphabet: MorseAlphabet
  audio: MorseAudio
  wpm?: number
}) {
  const [signals, setSignals] = useState<MorseCode>([])
  const [output, setOutput] = useState('')
  const [isPressed, setIsPressed] = useState(false)
  const [pressDuration, setPressDuration] = useState(0)
  const pressStartRef = useRef<number>(0)
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const rafRef = useRef<number | null>(null)

  const dotMs = 1200 / wpm
  const characterPauseMs = dotMs * 3

  // 상태 갱신 함수(updater) 안에서 다른 상태를 바꾸면 StrictMode에서 두 번 실행되므로,
  // 입력 중인 신호는 ref에도 두고 문자 확정은 ref를 기준으로 한다.
  const signalsRef = useRef<MorseCode>([])

  const submitCharacter = useCallback(() => {
    const result = engine.decode(signalsRef.current, alphabet)
    signalsRef.current = []
    setSignals([])
    if (result.entry !== null) {
      const symbol = result.entry.symbol
      setOutput((out) => out + symbol)
    }
  }, [alphabet])

  const startPress = useCallback(() => {
    if (pauseTimerRef.current !== null) {
      clearTimeout(pauseTimerRef.current)
      pauseTimerRef.current = null
    }
    void audio.resume()
    setIsPressed(true)
    pressStartRef.current = performance.now()
    setPressDuration(0)
    const tick = () => {
      setPressDuration(performance.now() - pressStartRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [audio])

  const endPress = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }

    const duration = performance.now() - pressStartRef.current
    setIsPressed(false)
    setPressDuration(duration)

    const signal = duration >= DASH_THRESHOLD_MS ? '-' : '.'
    signalsRef.current = [...signalsRef.current, signal]
    setSignals(signalsRef.current)

    if (pauseTimerRef.current !== null) {
      clearTimeout(pauseTimerRef.current)
    }
    pauseTimerRef.current = setTimeout(() => {
      submitCharacter()
    }, characterPauseMs)
  }, [characterPauseMs, submitCharacter])

  useEffect(() => {
    return () => {
      if (pauseTimerRef.current !== null) {
        clearTimeout(pauseTimerRef.current)
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.code === 'Space' && !isPressed && !event.repeat && !isShortcutBlocked(event, { allowOnControls: true })) {
        event.preventDefault()
        startPress()
      }
    }

    function onKeyUp(event: KeyboardEvent) {
      if (event.code === 'Space' && isPressed) {
        event.preventDefault()
        endPress()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [isPressed, startPress, endPress])

  const decoded = engine.decode(signals, alphabet).entry
  const feedbackSymbol = isPressed
    ? (pressDuration >= DASH_THRESHOLD_MS ? '−' : '·')
    : (decoded?.symbol ?? (signals.length > 0 ? '?' : ''))

  return (
    <section className="feature-panel keyer-panel" aria-label={t('keyerTitle', alphabet)}>
      <div className="panel-header">
        <h2>{t('keyerTitle', alphabet)}</h2>
        <p>{t('keyerDescription', alphabet)}</p>
      </div>

      <button
        type="button"
        className={`keyer-pad ${isPressed ? 'pressed' : ''}`}
        aria-label={t('keyerPadLabel', alphabet)}
        onPointerDown={startPress}
        onPointerUp={endPress}
        onPointerLeave={isPressed ? endPress : undefined}
        onPointerCancel={isPressed ? endPress : undefined}
      >
        <span
          className="keyer-feedback"
          style={{ transform: `scale(${Math.min(1 + pressDuration / 400, 2)})` }}
          aria-hidden="true"
        >
          {feedbackSymbol || t('tapOrHold', alphabet)}
        </span>
      </button>

      <div className="signal-display" aria-live="polite">
        {signals.length > 0 ? formatSignals(signals) : '\u00A0'}
      </div>

      <div className="decoded-preview" aria-live="polite">
        {decoded?.symbol ?? '?'}
      </div>

      <div className="output-area">
        <label htmlFor="keyer-output">{t('decodedTextKeyer', alphabet)}</label>
        <output id="keyer-output">{output}</output>
      </div>
    </section>
  )
}
