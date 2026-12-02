import { useState, useCallback, useEffect } from 'react'
import { MorseTree } from '../../components/MorseTree/MorseTree'
import { t } from '../../ui/copy'
import type { MorseAlphabet, MorseCode } from '../../core/morse/types'
import { createMorseEngine } from '../../core/morse/MorseEngine'
import type { MorseAudio } from '../../audio'
import { isShortcutBlocked } from '../../ui/keyboard'

const engine = createMorseEngine()

function formatSignals(signals: MorseCode): string {
  return signals.map((signal) => (signal === '-' ? '−' : '·')).join(' ')
}

export function ExplorePanel({
  alphabet,
  audio,
}: {
  alphabet: MorseAlphabet
  audio: MorseAudio
}) {
  const [code, setCode] = useState<MorseCode>([])
  const decoded = engine.decode(code, alphabet).entry

  const handleNodeSelect = useCallback(
    (selected: MorseCode) => {
      setCode(selected)
      audio.playSequence([selected])
    },
    [audio],
  )

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Enter') {
        if (!isShortcutBlocked(event)) {
          event.preventDefault()
          audio.playSequence([code])
        }
        return
      }
      if (isShortcutBlocked(event, { allowOnControls: true })) {
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setCode((prev) => [...prev, '.'])
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setCode((prev) => [...prev, '-'])
      } else if (event.key === 'Backspace') {
        event.preventDefault()
        setCode((prev) => prev.slice(0, -1))
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [audio, code])

  return (
    <section className="feature-panel explore-panel" aria-label={t('exploreTitle', alphabet)}>
      <div className="panel-header">
        <h2>{t('exploreTitle', alphabet)}</h2>
        <p>{t('exploreDescription', alphabet)}</p>
      </div>

      <div className="explore-display" aria-live="polite">
        {decoded !== null && decoded !== undefined ? (
          <div className="character-card">
            <span className="character-symbol" aria-label={t('characterAriaLabel', alphabet)}>
              {decoded.symbol}
            </span>
            <span className="character-label">{decoded.label}</span>
            <span className="character-code" aria-label={t('morseCodeAriaLabel', alphabet)}>
              {formatSignals(decoded.code)}
            </span>
          </div>
        ) : (
          <div className="character-card empty">
            {code.length > 0 ? formatSignals(code) : t('selectTreeNode', alphabet)}
          </div>
        )}
      </div>

      <button
        className="btn secondary play-button"
        onClick={() => audio.playSequence([code])}
        disabled={code.length === 0}
      >
        {t('playCode', alphabet)}
      </button>

      <MorseTree alphabet={alphabet} activeCode={code} onNodeSelect={handleNodeSelect} />

      <p className="keyboard-hint">
        {t('keyboardHint', alphabet)}
      </p>
    </section>
  )
}
