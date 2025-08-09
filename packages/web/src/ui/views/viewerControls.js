const html = require('nanohtml')

const viewerControls = (state, i18n) => html``;
// <div id='controls'>
//   <label for="toggleGrid" data-tooltip="${i18n`Toggle grid visibility.`}">
//     ${i18n`grid`}
//     <input type="checkbox" id="toggleGrid" checked=${state.viewer.grid.show} />
//   </label>
//   <label for="toggleAxes" data-tooltip="${i18n`Toggle axes visibility.`}">
//     ${i18n`axes`}
//     <input type="checkbox" id="toggleAxes" checked=${state.viewer.axes.show} />
//   </label>
//   <label for="toggleAutoRotate" data-tooltip="${i18n`Toggle automatic rotation.`}">
//     ${i18n`auto rotate`}
//     <input type="checkbox" id="toggleAutoRotate" checked=${state.viewer.rendering.autoRotate}/>
//   </label>
//   <label for="toggleAutoZoom" data-tooltip="${i18n`Toggle automatic zoom.`}">
//     ${i18n`auto zoom`}
//     <input type="checkbox" id="toggleAutoZoom" checked=${state.viewer.rendering.autoZoom}/>
//   </label>
// </div>`

module.exports = viewerControls
