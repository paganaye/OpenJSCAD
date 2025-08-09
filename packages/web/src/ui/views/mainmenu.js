const html = require('nanohtml')
const most = require( 'most')



const mainmenu = (state, i18n) => {
  const examplesData = require('../../../examples/examples.json')
  const menu = require('./menu')
  const toolBar = require('./toolbar')(state, i18n)

  let exampleToMenu = (ex) => {
    return Object.entries(ex).map((entry) => ({
      label: entry[0],
      children: entry[1].map(ex => {
        return {
          label: ex.title,
          onClick: () => console.log('Open example...'),

        }
      })
    }))
  }
  let fileMenu = menu(state, i18n, 'File', [
    {
      label: 'Open Example',
      children: exampleToMenu(examplesData)

    },
    { label: 'Open...', onClick: () => console.log('Open'), shortcut: 'Ctrl+O' },
    {},
    { label: 'Save', shortcut: 'Ctrl+S', onClick: () => console.log('Save') },
    {},
    {
      label: 'Export',
      children: [
        { label: 'STL', onClick: () => console.log('Export STL') },
        { label: 'DXF', onClick: () => console.log('Export DXF') }
      ]
    }
  ]);
  console.log(fileMenu)
  let designMenu = menu(state, i18n, 'Design', [
    { label: 'Auto save', onClick: () => console.log('Auto save') },
    { label: 'Auto reload', onClick: () => console.log('Auto reload') },
  ]);
  let viewMenu = menu(state, i18n, 'View', [
    { label: 'Editor', onClick: () => console.log('Grid') },
    {
      label: 'Rendering', children: [
        { label: 'Grid', onClick: () => console.log('Grid') },
        { label: 'Axes', onClick: () => console.log('Axes') },
        { label: 'Automatic rotation', onClick: () => console.log('Rotation') },
        { label: 'Automatic zoom', onClick: () => console.log('Zoom') }
      ]
    },
  ])
  let helpMenu = menu(state, i18n, 'Help', [
    {
      label: 'Documentation', children: [
        { label: 'User guide', onClick: () => console.log('Axes') },
        { label: 'API Reference', onClick: () => console.log('Axes') },
        { label: 'Open issues', onClick: () => console.log('Axes') }
      ]
    },
    {
      label: 'Forums', children: [
        { label: 'User group', onClick: () => console.log('Axes') },
        { label: 'Discord community', onClick: () => console.log('Axes') },
        { label: 'Announcements', onClick: () => console.log('Axes') }
      ]
    },
    {
      label: 'About', onClick: () => {
        window.dispatchEvent(new CustomEvent('ui:setActiveTool', { detail: { tool: 'help' } }))
      }
    },
  ])

  return html`
    <div class="menu-bar">
      ${fileMenu}
      ${designMenu}
      ${viewMenu}
      ${helpMenu}
      <div class="title-area">
        <div data-tooltip=${i18n`Programmatic 3D Modeling`}>JSCAD</div>
        <div id='designName'>${state.design.name}</div>
      </div>
      ${toolBar}
    </div>
  `;
}

module.exports = mainmenu
