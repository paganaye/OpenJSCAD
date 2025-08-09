// mini "popper" inspired by popperJS

/**
 * @typedef {Object} PopperOptions
 * @property {'bottom-start' | 'top-start' | 'right-start' | 'left-start'} [placement='bottom-start']
 *   Preferred placement of the floating element relative to the reference.
 * @property {[number, number]} [offset=[0,6]]
 *   Main-axis and cross-axis offset in pixels.
 * @property {number} [boundaryPadding=8]
 *   Padding inside the viewport boundaries to avoid overflow.
 * @property {boolean} [rtl=false]
 *   Whether layout is right-to-left.
 */

/**
 * @typedef {Object} PopperState
 * @property {'bottom-start' | 'top-start' | 'right-start' | 'left-start'} placement
 *   Final placement after possible flipping.
 * @property {number} x - Computed horizontal position in pixels.
 * @property {number} y - Computed vertical position in pixels.
 */

/**
 * @typedef {Object} PopperInstance
 * @property {() => PopperState} update
 *   Forces a recalculation and repositioning of the floating element.
 * @property {() => void} destroy
 *   Removes event listeners and disables further updates.
 * @property {PopperState} state
 *   Last computed position and placement.
 */

/**
 * Creates a simple popper instance to position a floating element relative to a reference element.
 * Unlike @popperjs/core, this is a minimal implementation with viewport clamping and flipping.
 *
 * @param {HTMLElement} reference - The reference element to position against.
 * @param {HTMLElement} floating - The floating element to position.
 * @param {PopperOptions} [options={}] - Configuration options for placement and behavior.
 * @returns {PopperInstance} The created popper instance with `update`, `destroy`, and `state`.
 */
function createPopper(reference, floating, options = {}) {
    const cfg = {
        placement: options.placement || 'bottom-start', // 'bottom-start' | 'top-start' | 'right-start' | 'left-start'
        offset: options.offset || [0, 6],               // [mainAxis, crossAxis]
        boundaryPadding: options.boundaryPadding ?? 8,  // marge intérieure du viewport
        rtl: !!options.rtl,
    };

    let destroyed = false;
    let ticking = false;

    // Forcer le mode "layer" attendu
    floating.style.position = 'fixed';
    floating.style.willChange = 'top, left';

    const listeners = [];
    const addL = (t, fn, opt) => { t.addEventListener?.(fn.name ? fn.name : 'scroll', fn, opt); listeners.push([t, fn, opt]); };
    const onScroll = () => requestUpdate();
    const onResize = () => requestUpdate();

    addL(window, onScroll, { passive: true });
    addL(window, onResize);
    if (window.visualViewport) {
        addL(window.visualViewport, onResize);
        addL(window.visualViewport, onScroll, { passive: true });
    }

    function requestUpdate() {
        if (destroyed || ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            ticking = false;
            update();
        });
    }

    function getRects() {
        const rRef = reference.getBoundingClientRect();
        const rFlo = floating.getBoundingClientRect();
        return { rRef, rFlo };
    }

    function computePreferred(placement, rRef, rFlo) {
        const [mainOffset, crossOffset] = cfg.offset;
        let x = 0, y = 0;

        const startX = cfg.rtl ? rRef.right - rFlo.width : rRef.left; // pour *-start horizontal
        const rightX = rRef.right;
        const leftX = rRef.left;
        const centerY = rRef.top + (rRef.height - rFlo.height) / 2;
        const startY = rRef.top; // pour *-start vertical

        switch (placement) {
            case 'bottom-start':
                x = (cfg.rtl ? rightX - rFlo.width : startX) + (cfg.rtl ? -crossOffset : crossOffset);
                y = rRef.bottom + mainOffset;
                break;
            case 'top-start':
                x = (cfg.rtl ? rightX - rFlo.width : startX) + (cfg.rtl ? -crossOffset : crossOffset);
                y = rRef.top - rFlo.height - mainOffset;
                break;
            case 'right-start':
                x = rRef.right + mainOffset;
                y = startY + crossOffset;
                break;
            case 'left-start':
                x = rRef.left - rFlo.width - mainOffset;
                y = startY + crossOffset;
                break;
            default:
                x = leftX;
                y = rRef.bottom + mainOffset;
        }
        return { x, y };
    }

    function flipIfNeeded(placement, pos, rRef, rFlo) {
        const pad = cfg.boundaryPadding;
        const vw = window.visualViewport?.width ?? window.innerWidth;
        const vh = window.visualViewport?.height ?? window.innerHeight;

        const overflow = {
            left: pos.x - pad,
            right: (pos.x + rFlo.width) - (vw - pad),
            top: pos.y - pad,
            bottom: (pos.y + rFlo.height) - (vh - pad),
        };

        let flipped = placement;

        if (placement.startsWith('bottom') && overflow.bottom > 0) {
            // Essayer top-start
            const test = computePreferred('top-start', rRef, rFlo);
            if (test.y >= pad) flipped = 'top-start';
        } else if (placement.startsWith('top') && overflow.top > 0) {
            const test = computePreferred('bottom-start', rRef, rFlo);
            if (test.y + rFlo.height <= vh - pad) flipped = 'bottom-start';
        } else if (placement.startsWith('right') && overflow.right > 0) {
            const test = computePreferred('left-start', rRef, rFlo);
            if (test.x >= pad) flipped = 'left-start';
        } else if (placement.startsWith('left') && overflow.left > 0) {
            const test = computePreferred('right-start', rRef, rFlo);
            if (test.x + rFlo.width <= vw - pad) flipped = 'right-start';
        }

        return flipped;
    }

    function clampToViewport(x, y, rFlo) {
        const pad = cfg.boundaryPadding;
        const vw = window.visualViewport?.width ?? window.innerWidth;
        const vh = window.visualViewport?.height ?? window.innerHeight;
        const clampedX = Math.min(Math.max(x, pad), vw - rFlo.width - pad);
        const clampedY = Math.min(Math.max(y, pad), vh - rFlo.height - pad);
        return { x: Math.round(clampedX), y: Math.round(clampedY) };
    }

    function update() {
        const { rRef, rFlo } = getRects();

        // 1) position préférée
        let placement = cfg.placement;
        let pos = computePreferred(placement, rRef, rFlo);

        // 2) flip si nécessaire
        placement = flipIfNeeded(placement, pos, rRef, rFlo);
        pos = computePreferred(placement, rRef, rFlo);

        // 3) clamp dans viewport
        pos = clampToViewport(pos.x, pos.y, rFlo);

        // 4) appliquer
        floating.style.left = `${pos.x}px`;
        floating.style.top = `${pos.y}px`;
        return { placement, x: pos.x, y: pos.y };
    }

    function destroy() {
        destroyed = true;
        listeners.forEach(([t, fn, opt]) => t.removeEventListener?.(fn.name ? fn.name : 'scroll', fn, opt));
    }

    // première mise à jour
    const res = update();

    return { update, destroy, get state() { return res; } };
}

module.exports = createPopper


