// Keyboard + mouse, normalised into game verbs for main.js.

export function attachInput(canvas, verbs) {
  let holding = false;
  const press = () => { holding = true; verbs.press(); };
  const release = () => { holding = false; verbs.release(); };

  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
  window.addEventListener('pointerup', release);
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
    else if (k === '1' || k === '2' || k === '3') verbs.spot(Number(k) - 1);
    else if (k === 'arrowleft' || k === 'a') verbs.spotDelta(-1);
    else if (k === 'arrowright' || k === 'd') verbs.spotDelta(1);
    else if (k === 'b') verbs.bait();
    else if (k === 's' || k === 'tab') { e.preventDefault(); verbs.shop(); }
    else if (k === 'r') verbs.restart();
    else if (k === 'escape') verbs.close();
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') release();
  });
  return { isHolding: () => holding };
}
