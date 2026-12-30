// The mouse cursor: a dot that follows the pointer and inverts whatever is under it, so it shows on a black
// scene and on a paper band alike. Over a link or a button it swells into a lens. The look is in styles.css
// (the "cursor" block); this file only moves it and tells it what it is over.
//
// Two layers follow the pointer. .cur-dot is the white dot that inverts. .cur-edge is a dark hairline around it:
// inverting a mid grey gives the same grey, and without the hairline the dot vanishes on fog and dusk.
// Phones and tablets keep their own pointer: without a mouse this file does nothing.
(() => {
  'use strict';
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const root = document.documentElement;
  const HOT = 'a[href], button, summary, label, input, select, textarea, [role="button"]';
  const layers = ['cur-edge', 'cur-dot'].map((name) => {
    const el = document.createElement('div');
    el.className = `cur ${name}`;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<i></i>';
    document.body.append(el);
    return el;
  });
  const set = (name, on) => { for (const el of layers) el.classList.toggle(name, on); };

  // The menu and the release notes are modal dialogs, and the browser draws those above everything else on the
  // page, whatever its z-index. So the dot lives in that same top layer, as a popover, and goes back on top of
  // it each time a dialog opens. A browser without popovers gets its own arrow back while a dialog is open.
  const topLayer = 'showPopover' in HTMLElement.prototype;
  let paused = false;
  const raise = () => {
    for (const el of layers) {
      if (el.matches(':popover-open')) el.hidePopover();
      el.showPopover();
    }
  };
  if (topLayer) {
    for (const el of layers) el.popover = 'manual';
    raise();
  }
  new MutationObserver(() => {
    if (topLayer) return raise();
    paused = !!document.querySelector('dialog[open]');
    if (paused) root.classList.remove('cur-in');
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });

  const place = (e) => {
    if (paused || e.pointerType === 'touch') return;
    const at = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    for (const el of layers) el.style.transform = at;
    root.classList.add('cur-in'); // from here on the arrow is hidden and the dot is shown
  };
  addEventListener('pointermove', place, { passive: true });
  // pointerover, not pointermove: the page scrolls under a still mouse, and only pointerover fires then
  addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch') set('on', !!(e.target.closest && e.target.closest(HOT))); }, { passive: true });
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return root.classList.remove('cur-in'); // a finger on a touch laptop: back to no cursor
    place(e);
    set('down', true);
  });
  addEventListener('pointerup', () => set('down', false));
  addEventListener('pointercancel', () => set('down', false));
  root.addEventListener('mouseleave', () => root.classList.remove('cur-in'));
})();
