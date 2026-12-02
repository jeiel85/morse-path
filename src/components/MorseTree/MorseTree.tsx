import { useMemo, useCallback, useLayoutEffect, useRef } from 'react'
import { t, format } from '../../ui/copy'
import type { MorseAlphabet, MorseCode, MorseEntry, MorseNode } from '../../core/morse/types'
import { createMorseEngine } from '../../core/morse/MorseEngine'

const MAX_DEPTH = 5
const VIEWBOX_WIDTH = 1400
const VIEWBOX_HEIGHT = 360
const ROOT_X = VIEWBOX_WIDTH / 2
const ROOT_Y = 48
const Y_STEP = 56
// 가장 깊은 노드까지의 가로 거리는 SPREAD × 31/32이므로, 양 끝 노드가 틀 밖으로 잘리지 않게 여유를 둔다.
const SPREAD = 680
const NODE_RADIUS = 14

const engine = createMorseEngine()

export interface MorseTreeProps {
  readonly alphabet: MorseAlphabet
  readonly activeCode?: MorseCode
  readonly onNodeSelect?: (code: MorseCode) => void
}

interface TreeNodeInfo {
  code: MorseCode
  x: number
  y: number
  entry?: MorseEntry
  children: TreeNodeInfo[]
}

function buildTreeNodes(
  node: MorseNode,
  code: MorseCode,
  depth: number,
  x: number,
  y: number,
): TreeNodeInfo {
  const info: TreeNodeInfo = { code: [...code], x, y, entry: node.entry, children: [] }

  if (depth >= MAX_DEPTH) {
    return info
  }

  const offset = SPREAD / Math.pow(2, depth + 1)

  if (node.dot !== undefined) {
    const child = buildTreeNodes(node.dot, [...code, '.'], depth + 1, x - offset, y + Y_STEP)
    info.children.push(child)
  }

  if (node.dash !== undefined) {
    const child = buildTreeNodes(node.dash, [...code, '-'], depth + 1, x + offset, y + Y_STEP)
    info.children.push(child)
  }

  return info
}

function isCodePrefix(prefix: MorseCode, full: MorseCode): boolean {
  if (prefix.length > full.length) {
    return false
  }
  return prefix.every((signal, index) => signal === full[index])
}

function nodeLabel(node: TreeNodeInfo, alphabet: MorseAlphabet): string {
  if (node.entry !== undefined) {
    return `${node.entry.symbol}${node.entry.label && node.entry.label !== node.entry.symbol ? ` (${node.entry.label})` : ''}`
  }
  if (node.code.length === 0) {
    return t('start', alphabet)
  }
  return ''
}

function TreeNode({
  node,
  alphabet,
  activeCode,
  onNodeSelect,
}: {
  node: TreeNodeInfo
  alphabet: MorseAlphabet
  activeCode?: MorseCode
  onNodeSelect?: (code: MorseCode) => void
}) {
  const isActive = activeCode !== undefined && isCodePrefix(node.code, activeCode)

  const handleClick = useCallback(() => {
    onNodeSelect?.(node.code)
  }, [node.code, onNodeSelect])

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<SVGGElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onNodeSelect?.(node.code)
      }
    },
    [node.code, onNodeSelect],
  )

  const label = nodeLabel(node, alphabet)
  const branchLabel = node.code.length > 0 ? (node.code[node.code.length - 1] === '-' ? '−' : '·') : ''

  const signalNames = node.code.map((s) => (s === '-' ? t('dash', alphabet).toLowerCase() : t('dot', alphabet).toLowerCase())).join(' ')

  return (
    <g className="tree-node-group">
      {node.children.map((child) => {
        const childActive = activeCode !== undefined && isCodePrefix(child.code, activeCode)
        return (
          <line
            key={`edge-${child.code.join('')}`}
            x1={node.x}
            y1={node.y}
            x2={child.x}
            y2={child.y}
            className={`tree-edge ${childActive ? 'active' : ''}`}
          />
        )
      })}
      {node.code.length > 0 && (
        <text
          x={node.x}
          y={node.y - 22}
          className="tree-branch-label"
          textAnchor="middle"
          aria-hidden="true"
        >
          {branchLabel}
        </text>
      )}
      <circle
        cx={node.x}
        cy={node.y}
        r={NODE_RADIUS}
        className={`tree-node ${isActive ? 'active' : ''}`}
        role="button"
        tabIndex={0}
        aria-label={label || `${t('morseCode', alphabet)} ${signalNames}`}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      />
      {label !== '' && (
        <text x={node.x} y={node.y + 5} className="tree-node-label" textAnchor="middle" aria-hidden="true">
          {node.entry?.symbol ?? ''}
        </text>
      )}
      {/* 자식은 자기 노드 뒤에 그려 Tab 순서가 루트 → 점 가지 → 선 가지(전위 순회)가 되게 한다. */}
      {node.children.map((child) => (
        <TreeNode
          key={`node-${child.code.join('')}`}
          node={child}
          alphabet={alphabet}
          activeCode={activeCode}
          onNodeSelect={onNodeSelect}
        />
      ))}
    </g>
  )
}

export function MorseTree({ alphabet, activeCode, onNodeSelect }: MorseTreeProps) {
  const root = useMemo(() => {
    const tree = engine.getTree(alphabet)
    return buildTreeNodes(tree, [], 0, ROOT_X, ROOT_Y)
  }, [alphabet])

  const alphabetName = alphabet === 'hangul' ? t('alphabetHangul', alphabet) : t('alphabetEnglish', alphabet)

  // 좁은 화면에서는 트리를 가로 스크롤로 보여 주므로, 처음에는 루트(가운데)가 보이게 맞춘다.
  const scrollerRef = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (scroller !== null) {
      scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2
    }
  }, [alphabet])

  return (
    <section ref={scrollerRef} className="morse-tree" aria-labelledby="morse-tree-title">
      <h2 id="morse-tree-title" className="sr-only">
        {t('morseTreeTitle', alphabet)}
      </h2>
      <svg
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        role="group"
        aria-label={format('morseTreeAria', alphabet, { alphabet: alphabetName })}
        preserveAspectRatio="xMidYMid meet"
      >
        <rect
          x={1}
          y={1}
          width={VIEWBOX_WIDTH - 2}
          height={VIEWBOX_HEIGHT - 2}
          rx={16}
          className="tree-frame"
        />
        <TreeNode node={root} alphabet={alphabet} activeCode={activeCode} onNodeSelect={onNodeSelect} />
      </svg>
    </section>
  )
}
