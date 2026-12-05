// Dispatch the normal entry button action once gesture intent is clear.
export function bindOpeningControls(button, canvas, available) {
  const controls = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright', 'p', '/']);
  const interactive = 'a[href],button,input,textarea,select,[contenteditable]:not([contenteditable="false"]),dialog,nav,header,[role="button"],[role="dialog"],.crystal-viewer';
  const blocked = target => target?.closest?.(interactive);
  let lastTap = null, finger = null, pinchStart = null, heldAction = null;
  function enter(event) {
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();
    finger = lastTap = pinchStart = null;
    button.click();
  }
  window.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if (event.repeat && heldAction === key) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (!available() || event.defaultPrevented || event.isComposing || event.repeat ||
        event.ctrlKey || event.metaKey || event.altKey || blocked(event.target) || !controls.has(key)) return;
    if (key === 'p' || key === '/') heldAction = key;
    enter(event);
  }, true);
  window.addEventListener('keyup', event => {
    if (event.key.toLowerCase() === heldAction) heldAction = null;
  }, true);
  window.addEventListener('blur', () => { heldAction = finger = lastTap = pinchStart = null; });
  let wheelTime = -Infinity;
  window.addEventListener('wheel', event => {
    if (!event.deltaY || event.defaultPrevented || blocked(event.target) || event.metaKey || (event.ctrlKey && !available())) return;
    const now = performance.now();
    if (available()) { wheelTime = now; enter(event); }
    else if (now-wheelTime < 160) {
      wheelTime = now;
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, {capture:true, passive:false});
  const distance = (a,b) => Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY);
  const options = {capture:true, passive:false};
  const sceneTarget = target => target === canvas || target?.closest?.('#intro,#joystick');
  window.addEventListener('touchstart', event => {
    if (!available() || blocked(event.target) || !sceneTarget(event.target)) { finger = lastTap = pinchStart = null; return; }
    const [a,b] = event.touches;
    if (event.touches.length === 2) {
      pinchStart = distance(a,b); finger = lastTap = null;
    } else if (event.touches.length === 1) {
      finger = {id:a.identifier, time:performance.now(), clientX:a.clientX, clientY:a.clientY};
    } else { finger = lastTap = pinchStart = null; }
  }, options);
  window.addEventListener('touchmove', event => {
    if (!available()) return;
    const [a,b] = event.touches;
    if (pinchStart !== null && b && Math.abs(distance(a,b)-pinchStart) >= 8) enter(event);
    else if (finger && a && a.identifier === finger.id && distance(a,finger) >= 18) enter(event);
  }, options);
  window.addEventListener('touchend', event => {
    const start = finger, end = event.changedTouches[0], now = performance.now();
    finger = pinchStart = null;
    if (!available() || !start || !end || event.touches.length || start.id !== end.identifier ||
        now-start.time > 250 || distance(start,end)>10) { lastTap = null; return; }
    if (lastTap && now-lastTap.time <= 350 && distance(lastTap,end)<=32) enter(event);
    else lastTap = {time:now, clientX:end.clientX, clientY:end.clientY};
  }, options);
  window.addEventListener('touchcancel', () => { finger = lastTap = pinchStart = null; }, true);
}
