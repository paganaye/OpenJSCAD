const html = require('nanohtml')

module.exports = function verticalSeparator(state, i18n, opts = {}) {
  const options = {
    minLeft: 40,
    minRight: 40,
    ...opts
  }

  function setLeftPct(left, right, pct) {
    // fige la colonne gauche à pct% du parent; la droite prend le reste
    left.style.flex = `0 0 ${pct}%`
    if (right) right.style.flex = '1'
  }


  function onPointerDown(ev) {
    const sep = ev.currentTarget
    const parent = sep.parentElement
    const left = sep.previousElementSibling
    const right = sep.nextElementSibling
    if (!parent || !left || !right) return

    sep.setPointerCapture?.(ev.pointerId)

    const startX = ev.clientX
    const total = parent.clientWidth
    const sepWidth = sep.offsetWidth || 0

    const leftStartPx = left.getBoundingClientRect().width
    const minPx = Math.max(0, options.minLeft)
    const maxPx = Math.max(0, total - sepWidth - options.minRight)

    // borne triviale si trop exigu
    if (maxPx <= minPx) {
      const pct = (minPx / total) * 100
      setLeftPct(left, right, pct)
      return
    }

    function onPointerMove(e) {
      const dx = e.clientX - startX
      const nextPx = clamp(leftStartPx + dx, minPx, maxPx)
      const nextPct = (nextPx / total) * 100
      setLeftPct(left, right, nextPct)
    }

    function cleanup() {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', cleanup)
      window.removeEventListener('pointercancel', cleanup)
      sep.releasePointerCapture?.(ev.pointerId)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', cleanup)
    window.addEventListener('pointercancel', cleanup)

    ev.preventDefault()
  }

  // Création: si aucune règle inline explicite, on met 50/50
  function onCreate(sep) {
    const parent = sep.parentElement
    const left = sep.previousElementSibling
    const right = sep.nextElementSibling
    if (!parent || !left || !right) return


    setLeftPct(left, right, 50)
    
  }

  const el = html`<div
    class="vertical-separator"
    onpointerdown=${onPointerDown}
  />`

  // onCreate après insertion dans le DOM
  queueMicrotask(() => onCreate(el))

  return el
}

function clamp(x, min, max) {
  return Math.min(Math.max(x, min), max)
}