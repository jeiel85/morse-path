import { useState, useMemo } from 'react'
import { t } from '../../ui/copy'
import type { MorseAlphabet, MorseCode } from '../../core/morse/types'
import type { MorseAudio } from '../../audio'
import { encodeText } from './encodeText'

function formatSignals(signals: MorseCode): string {
  return signals.map((signal) => (signal === '-' ? '−' : '·')).join(' ')
}

export function EncodePanel({
  alphabet,
  audio,
}: {
  alphabet: MorseAlphabet
  audio: MorseAudio
}) {
  const [text, setText] = useState('')
  const encoded = useMemo(() => encodeText(text, alphabet), [text, alphabet])

  const handlePlayAll = () => {
    if (encoded.length === 0) {
      return
    }
    // 부호표에 없는 문자는 건너뛰고, 공백은 단어 간격으로 재생한다.
    audio.playSequence(
      encoded.flatMap((item) => {
        if (item.kind === 'word-gap') {
          return [null]
        }
        return item.entry === null ? [] : [item.entry.code]
      }),
    )
  }

  return (
    <section className="feature-panel encode-panel" aria-label={t('encodeTitle', alphabet)}>
      <div className="panel-header">
        <h2>{t('encodeTitle', alphabet)}</h2>
        <p>{t('encodeDescription', alphabet)}</p>
      </div>

      <label htmlFor="encode-input" className="sr-only">
        {t('textToEncode', alphabet)}
      </label>
      <input
        id="encode-input"
        type="text"
        className="text-input"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={alphabet === 'hangul' ? t('placeholderHangul', alphabet) : t('placeholderEnglish', alphabet)}
        aria-label={t('textToEncode', alphabet)}
      />

      <button
        className="btn primary play-button"
        onClick={handlePlayAll}
        disabled={encoded.length === 0}
      >
        {t('playAll', alphabet)}
      </button>

      <div className="encoded-output" aria-live="polite">
        {encoded.length === 0 ? (
          <p className="empty-hint">{t('emptyHint', alphabet)}</p>
        ) : (
          <ul className="encoded-char-list">
            {encoded.map((item, index) =>
              item.kind === 'word-gap' ? (
                <li key={`gap-${index}`} className="encoded-char word-gap">
                  <span className="encoded-symbol" aria-hidden="true">{'\u00A0'}</span>
                  <span className="encoded-code">/</span>
                </li>
              ) : (
                <li key={`${item.symbol}-${index}`} className="encoded-char">
                  <span className="encoded-symbol">{item.symbol}</span>
                  <span className="encoded-code">
                    {item.entry !== null ? formatSignals(item.entry.code) : '?'}
                  </span>
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </section>
  )
}
