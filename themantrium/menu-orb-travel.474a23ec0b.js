// Drive both halves on rendered frames so a background tab cannot skip the arrival.
export function createMenuOrbTravel(orb, enterTemple) {
  const source = orb.position.clone();
  const savedPosition = orb.position.clone();
  const savedScale = orb.scale.clone();
  const glitch = orb.material.uniforms.glitch;
  let phase = 'idle', index = -1, elapsed = 0;
  let savedGlitch = 0, savedVisible = false, roomOrb = null, roomVisible = false;

  function cancel() {
    phase = 'idle';
    index = -1;
    elapsed = 0;
  }

  return {
    get departing() { return phase === 'departure'; },
    select(destination, room, site, inSanctum, reduced) {
      cancel();
      if (reduced) { enterTemple(destination); return; }
      source.copy(orb.position);
      if (room && site) {
        // Match the room-to-roof transform used by the menu camera.
        const p = room.orb.position, scale = 5.15 / 22;
        source.set(site.x + (p.x+p.z)*Math.SQRT1_2*scale,
                   3.79 + p.y*scale + orb.geometry.parameters.radius,
                   site.z + (p.z-p.x)*Math.SQRT1_2*scale);
      } else if (inSanctum) {
        // The overhead map represents the underground chamber at the central opening.
        source.y = orb.geometry.parameters.radius + .35;
      }
      phase = 'departure';
      index = destination;
    },
    cancel,
    update(dt, menuBlend) {
      if (phase === 'idle') return;
      elapsed += dt;
      if (phase === 'departure' && elapsed >= .52) {
        phase = 'hidden'; elapsed = 0;
        enterTemple(index);
      } else if (phase === 'hidden' && menuBlend <= .17) {
        // The room now fills the screen. Its orb can materialize on camera.
        phase = 'arrival'; elapsed = 0;
      } else if (phase === 'arrival' && elapsed >= .70) {
        cancel();
      }
    },
    beforeRender(interiorOrb) {
      if (phase === 'idle') return;
      savedPosition.copy(orb.position);
      savedScale.copy(orb.scale);
      savedVisible = orb.visible;
      savedGlitch = glitch.value;
      roomOrb = interiorOrb;
      if (roomOrb) roomVisible = roomOrb.visible;
      if (phase === 'departure') {
        const amount = Math.min(1, elapsed/.43);
        orb.position.copy(source);
        orb.scale.setScalar(1 + .22*amount);
        orb.visible = elapsed < .43;
        glitch.value = amount;
      } else {
        orb.visible = false;
        glitch.value = phase === 'arrival' ? 1 - elapsed/.70 : 0;
      }
      if (roomOrb) roomOrb.visible = phase === 'arrival';
    },
    afterRender() {
      if (phase === 'idle') return;
      orb.position.copy(savedPosition);
      orb.scale.copy(savedScale);
      orb.visible = savedVisible;
      glitch.value = savedGlitch;
      if (roomOrb) roomOrb.visible = roomVisible;
      roomOrb = null;
    }
  };
}
