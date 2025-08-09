// packages/web/src/ui/flow/tools.js
const most = require('most')
const { withLatestFrom } = require('../../most-utils')

const actions = ({ sources }) => {
  // 1) Intention depuis la vue (CustomEvent)
  const setActiveToolEvt$ = most.fromEvent('ui:setActiveTool', window) // ev.detail.tool

  // 2) (Optionnel) Intention depuis des éléments DOM existants
  const domClicks$ = most.mergeArray([
    sources.dom.select('#toggleOptions').events('click').map(() => 'options'),
    sources.dom.select('#toggleEditor').events('click').map(() => 'editor'),
    sources.dom.select('#toggleHelp').events('click').map(() => 'help'),
    // fermer l’outil actif quand on clique un exemple
    sources.dom.select('.example').events('mouseup').map(() => undefined)
  ])

  // 3) Stream unifié d’intentions: 'help' | 'editor' | 'options' | undefined
  const intent$ = most.merge(
    setActiveToolEvt$.map(ev => ev.detail && ev.detail.tool),
    domClicks$
  )

  // 4) Calculer le toggle en fonction de l’état courant, puis émettre vers le driver 'state'
  const setActiveTool$ = intent$
    .thru(withLatestFrom((state, tool) => {
      const next = state.activeTool === tool ? undefined : tool
      return { activeTool: next }              // slice partiel
    }, sources.state))
    .map(slice => ({ sink: 'state', state: slice, type: 'setActiveTool' }))

  return { setActiveTool$ }
}

module.exports = actions