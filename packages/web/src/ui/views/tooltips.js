const html = require('nanohtml')
const { createPopper } = require('@popperjs/core');

module.exports = function tooltips(state, i18n) {
    setTimeout(() => {
        let tooltipEl = document.getElementById("tooltip");
        document.querySelectorAll('[data-tooltip]').forEach((el) => {
            let popper;

            el.addEventListener('mouseenter', () => {
                popper = createPopper(el, tooltipEl, {
                    placement: 'bottom',
                    modifiers: [
                        {
                            name: 'offset', options: { offset: [0, 6] },
                        },
                    ],
                });
                tooltipEl.textContent = el.getAttribute('data-tooltip');
                tooltipEl.style.display = 'block';
            });

            el.addEventListener('mouseleave', () => {
                tooltipEl.style.display = 'none';
                if (popper) {
                    popper.destroy();
                    popper = null;
                }
            });
        });
    }, 100);
    return html`
    <div id='tooltip' style="display:none"> </div>
  `
}

