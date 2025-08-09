const html = require('nanohtml')


module.exports = function status(state, paramsCallbacktoStream) {
  return html`<span id="status">
    ${errorStatus(state, paramsCallbacktoStream)}
    ${busyStatus(state, paramsCallbacktoStream)}
  </span>`
}

function errorStatus(state) {
  const s = (state && state.status) || {}
  const err = s.error
  if (!err) return ''

  function formatWhere() {
    if (!err) return ''
    const file = err.fileName && !String(err.fileName).startsWith('blob') ? String(err.fileName) : ''
    const line = err && err.lineNumber != null ? String(err.lineNumber) : ''
    const col = err && err.columnNumber != null ? String(err.columnNumber) : ''
    const pos = [line, col].filter(Boolean).join(':')
    const where = [file, pos].filter(Boolean).join(':')
    return where ? `${where} where` : ''
  }

  function formatWhat() {
    if (!err) return ''
    const name = err.name || 'Error'
    const msg = err.message || ''
    const what = `${name}: ${msg}`.trim()
    return what ? `${what} what` : ''
  }

  const where = formatWhere()
  const what = formatWhat()
  return statusLine(where, what, '#ef4444') // rouge
}

function busyStatus(state) {
  const s = (state && state.status) || {}
  const busyText = s.busy ? 'processing, please wait' : ''
  return statusLine('', busyText, '#0a84ff') // bleu
}

// Status line: n'émet rien si label ET text sont vides.
function statusLine(label, text, color = '') {
  const hasLabel = !!(label && String(label).trim())
  const hasText = !!(text && String(text).trim())
  if (!hasLabel && !hasText) return ''

  function styleStr() {
    const styles = [
      'padding:6px 10px',
      'font-family:system-ui,sans-serif',
      'font-size:13px',
      'line-height:1.35',
    ]
    if (color) {
      styles.push(`color:${color}`, `border-left:4px solid ${color}`)
    }
    return styles.join(';')
  }

  const style = styleStr(color)
  return html`<div class="status-line" style=${style}>
    ${hasLabel ? html`<span class="status-label">${label}</span>` : ''}
    ${hasText ? html`<span class="status-text">${text}</span>` : ''}
  </div>`
}

