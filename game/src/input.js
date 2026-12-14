// Summit Current input: keyboard and mouse mapped onto the cast, strike and reel verbs.

export function makeInput() {
  return { left: false, right: false, reel: false, pressed: new Set(), released: new Set() };
}

export function attachInput(input, canvas, onAimPoint) {
  const down = (e) => {
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed.add(e.code);
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
    if (e.code === 'Space') input.reel = true;
  };
  const up = (e) => {
    input.released.add(e.code);
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
    if (e.code === 'Space') input.reel = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', (e) => {
    input.pressed.add('Space'); input.reel = true;
    onAimPoint(e);
  });
  canvas.addEventListener('pointerup', () => { input.released.add('Space'); input.reel = false; });
  canvas.addEventListener('pointermove', (e) => { if (e.buttons) onAimPoint(e); });
}

export function takePress(input, code) {
  if (!input.pressed.has(code)) return false;
  input.pressed.delete(code);
  return true;
}
export function takeRelease(input, code) {
  if (!input.released.has(code)) return false;
  input.released.delete(code);
  return true;
}
export function clearEdges(input) { input.pressed.clear(); input.released.clear(); }
