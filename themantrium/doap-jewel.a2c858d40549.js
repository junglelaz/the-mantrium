export function attachDoapCase(object, face, link, onScroll) {
  const reader = link.closest('.temple-reading');
  const events = new AbortController();
  const {signal} = events;
  const spread = document.createElement('div');
  spread.className = 'doap-spread';
  spread.append(...object.children);
  const tray = document.createElement('div');
  tray.className = 'doap-tray';
  const note = document.createElement('span');
  note.className = 'doap-note';
  note.textContent = "Ha! This is 2027. You really thought you'd find a CD here??";
  tray.append(note);
  const lid = document.createElement('div');
  lid.className = 'doap-lid';
  const booklet = document.createElement('div');
  booklet.className = 'doap-booklet';
  const mark = document.createElement('img');
  mark.alt = 'Mantrium';
  mark.src = '/themantrium/public/mark.svg';
  mark.draggable = false;
  booklet.append(mark);
  lid.append(face, booklet);
  spread.append(tray, lid);
  object.append(spread);
  object.setAttribute('role', 'button');
  object.tabIndex = 0;
  let open = false;
  function setOpen(value) {
    open = value;
    object.setAttribute('aria-expanded', String(open));
    object.setAttribute('aria-label', open ? 'Close the DOAP CD case. ' + note.textContent : 'Open the DOAP CD case');
    booklet.setAttribute('aria-hidden', String(!open));
    tray.setAttribute('aria-hidden', String(!open));
    face.setAttribute('aria-hidden', String(open));
  }
  setOpen(false);
  object.addEventListener('click', () => { if (!dragged) setOpen(!open); }, {signal});
  object.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) setOpen(!open);
    }
  }, {signal});

  let dragged = false;
  if (reader) {
    const initialTop = reader.scrollTop;
    reader.addEventListener('scroll', () => {
      if (Math.abs(reader.scrollTop - initialTop) >= 16) onScroll();
    }, {passive:true, signal});
    const scrollBy = distance => reader.scrollBy({top:distance, behavior:'instant'});
    object.addEventListener('wheel', event => {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? reader.clientHeight : 1;
      scrollBy(event.deltaY * unit);
    }, {passive:false, signal});
    let startY, lastY, startX;
    object.addEventListener('pointerdown', event => {
      dragged = false;
      if (event.pointerType !== 'touch' || !event.isPrimary) return;
      startX = event.clientX;
      startY = lastY = event.clientY;
      object.setPointerCapture(event.pointerId);
    }, {signal});
    object.addEventListener('pointermove', event => {
      if (lastY == null || !event.isPrimary) return;
      const dy = event.clientY - startY;
      if (!dragged && Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(event.clientX - startX)) dragged = true;
      if (dragged) scrollBy(lastY - event.clientY);
      lastY = event.clientY;
    }, {signal});
    object.addEventListener('lostpointercapture', () => { lastY = null; }, {signal});
  }
  return {toggle:() => setOpen(!open), dispose:() => events.abort()};
}
