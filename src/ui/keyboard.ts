/** 전역 단축키를 처리하지 말아야 하는 키 입력인지 판단한다. */
export function isShortcutBlocked(event: KeyboardEvent, options: { allowOnControls?: boolean } = {}): boolean {
  // 다른 핸들러(트리 노드 등)가 이미 처리했거나, 브라우저 단축키(Alt+← 뒤로 가기 등)인 경우
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
    return true
  }
  const target = event.target
  if (!(target instanceof Element)) {
    return false
  }
  // 입력 필드·슬라이더에서는 그 요소의 기본 키 동작을 살린다.
  if (target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])') !== null) {
    return true
  }
  // 버튼·링크에서 Enter/Space는 그 컨트롤을 누르는 동작이어야 한다.
  return options.allowOnControls !== true && target.closest('button, a[href]') !== null
}
