let lockCount = 0

export function lockBodyScroll() {
  if (typeof document === 'undefined') return
  lockCount += 1
  document.body.style.overflow = 'hidden'
  document.body.dataset.modalOpen = 'true'
  window.dispatchEvent(new CustomEvent('vd:modal-state-change'))
}

export function unlockBodyScroll() {
  if (typeof document === 'undefined') return
  lockCount = Math.max(0, lockCount - 1)
  if (lockCount === 0) {
    document.body.style.overflow = ''
    delete document.body.dataset.modalOpen
  }
  window.dispatchEvent(new CustomEvent('vd:modal-state-change'))
}
