const { main } = require('@popperjs/core')
const html = require('nanohtml')

const dom = (state, i18n, paramsCallbacktoStream, editorCallbackToStream) => {
  const i18nFake = (x) => x
  i18nFake.translate = (x) => x
  i18n = i18n || i18nFake

  const options = require('./options')(state, i18n)
  const parameters = require('./designParameters')(state, paramsCallbacktoStream, i18n)
  const status = require('./status')(state, i18n)
  const help = require('./help')(state, i18n)

  // const io = require('./io')(state, i18n)
  const editor = require('./editor').editorWrapper(state, editorCallbackToStream, i18n)

  const verticalSeparator = require('./verticalSeparator')(state, i18n)
  const viewer = require('./viewer')(state, i18n)
  const tooltips = require('./tooltips')(state, i18n);
  const mainmenu = require('./mainmenu')(state, i18n);

  if (state.themes && state.themes.themeSettings) {
    // set the global CSS variables (theme)
    const { mainTextColor, secondaryTextColor } = state.themes.themeSettings
    const bodyEL = document.body
    bodyEL.style.setProperty('--main-text-color', `${mainTextColor}`)
    bodyEL.style.setProperty('--secondary-text-color', `${secondaryTextColor}`)
  }

  const output = html`
  <div id='container'>
    <div class="main-area">
      ${mainmenu}
      ${status}
      <div class="editor-and-viewer">
        <div class="panel">
          ${editor}
        </div>
        ${verticalSeparator}
        <div class="panel">
          ${viewer}
        </div>
      </div>
    </div>
    ${parameters}
    ${options}
    ${help}
    ${tooltips}
  </div>
  `

  return output
}

module.exports = dom
