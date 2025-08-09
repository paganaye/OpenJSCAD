const html = require('nanohtml')

/**
 * @typedef BarButton
 * @property {string} label
 * @property {string} icon
 * @property {() => void} [onClick]
 * @property {BarButton[]} [children]
 * @property {string} [shortcut] // optionnel en pratique
 */

/**
 * Create a bar with buttons
 * @param {object} state
 * @param {object} i18n
 * @param {BarButton[]} buttons
 * @returns {HTMLElement} - HTML Menu element (wrapper <div>)
 */
function barButton(state, i18n, item) {
  const btnEl = html`<button onclick=${() => {
    console.log("Button clicked");
  }}>${item.icon}</button>`

  if (item.onClick) btnEl.addEventListener('click', item.onClick)

  return btnEl
}

function bar(state, i18n, items) {
  const barEl = html`<div class="bar"></div>`
  items.forEach(item => {
    barEl.appendChild(barButton(state, i18n, item))
  })
  return barEl
}


module.exports = bar
