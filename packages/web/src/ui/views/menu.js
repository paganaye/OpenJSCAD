const html = require('nanohtml')
const createPopper = require('./createPopper')

/**
 * @typedef MenuItem
 * @property {string} label
 * @property {() => void} [onClick]
 * @property {MenuItem[]} [children]
 * @property {string} [shortcut] // optionnel en pratique
 */

/**
 * Create a menu with possible sub menus
 * @param {object} state
 * @param {object} i18n
 * @param {string} label
 * @param {MenuItem[]} items
 * @returns {HTMLElement} - HTML Menu element (wrapper <div>)
 */
function menu(state, i18n, label, items) {
  const button = html`<button aria-haspopup="menu" aria-expanded="false">${label}</button>`
  const dropDownMenuEl = buildDropDownMenu(items)
  dropDownMenuEl.setAttribute('role', 'menu')

  const wrapper = html`<div class="menu-button">${button}${dropDownMenuEl}</div>`
  let popperInstance = null

  button.onclick = () => {
    const makeVisible = (dropDownMenuEl.style.display !== 'flex')
    dropDownMenuEl.style.display = makeVisible ? 'flex' : 'none'
    if (popperInstance) cleanupPopper();
    if (makeVisible) popperInstance = createPopper(button, dropDownMenuEl, { placement: 'bottom-start' })

  }

  document.addEventListener('mousedown', e => {
    if (!dropDownMenuEl.contains(e.target) && !button.contains(e.target)) {
      dropDownMenuEl.style.display = 'none'
      cleanupPopper()
    }
  })

  function cleanupPopper() {
    dropDownMenuEl.style.display = 'none';
    if (popperInstance) popperInstance.destroy(), popperInstance = null
  }


  return wrapper
}

function buildDropDownMenu(items) {
  const dropDownMenuEl = html`<div class="dropdown-menu"></div>`
  items.forEach(item => {
    const menuitemEl = html`<div class="menuitem">
        <span class="menuitem-check-area"></span>
        <span class="menuitem-label">${item.label}</span>
        ${item.shortcut
        ? html`<span class="menu-shortcut" aria-hidden="true">${item.shortcut}</span>`
        : ''}
      </div>`
    if (item.onClick) menuitemEl.addEventListener('click', item.onClick)
    if (!item.children) {
      if (item.label) dropDownMenuEl.appendChild(menuitemEl)

    } else {
      const submenuEl = buildDropDownMenu(item.children)
      submenuEl.classList.add('dropdown-submenu')
      const wrapper = html`<div class="submenu-wrapper">${menuitemEl}${submenuEl}</div>`
      let submenuPopper = null
      wrapper.addEventListener('mouseenter', () => {
        submenuEl.style.display = 'block'
        menuitemEl.classList.add('selected')
        submenuPopper = createPopper(menuitemEl, submenuEl, { placement: 'right-start' })
      })
      wrapper.addEventListener('mouseleave', () => {
        submenuEl.style.display = 'none'
        menuitemEl.classList.remove('selected')
        if (submenuPopper) {
          submenuPopper.destroy();
          submenuPopper = null;
        }
      })
      dropDownMenuEl.appendChild(wrapper)
    }
  })

  return dropDownMenuEl
}

module.exports = menu
