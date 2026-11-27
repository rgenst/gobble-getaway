// Keyboard and mouse input, translated into one movement intent per frame.
export function createInput(canvas) {
  const keys = new Set();
  const pointer = { x: 0, y: 0, down: false, clicked: false };

  window.addEventListener('keydown', (event) => {
    keys.add(event.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    pointer.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  });
  canvas.addEventListener('pointerdown', () => { pointer.down = true; pointer.clicked = true; });
  window.addEventListener('pointerup', () => { pointer.down = false; });

  function readIntent() {
    let x = 0;
    let y = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
    const length = Math.hypot(x, y) || 1;
    const intent = {
      x: x / length,
      y: y / length,
      dash: keys.has('Space') || keys.has('ShiftLeft') || keys.has('ShiftRight') || pointer.down,
      restart: keys.has('KeyR') || keys.has('Enter'),
      pointer: { ...pointer },
    };
    pointer.clicked = false;
    return intent;
  }

  return { readIntent };
}
