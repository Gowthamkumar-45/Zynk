/**
 * Shared input state for the 3D scenes (scroll + pointer).
 *
 * R3F's <Canvas> renders in a separate reconciler, so React context doesn't
 * cross into it cleanly. A tiny module-level singleton is the simplest way to
 * feed page scroll + mouse position into useFrame loops.
 *
 *   progress : page scroll position normalised to 0..1
 *   px, py   : pointer position normalised to -1..1 (0,0 = centre)
 */
const scroll = { progress: 0, px: 0, py: 0 };

let attached = false;

export function attachScrollTracking() {
  if (attached || typeof window === "undefined") return () => {};
  attached = true;

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scroll.progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  };

  const onMove = (e) => {
    scroll.px = (e.clientX / window.innerWidth) * 2 - 1;
    scroll.py = (e.clientY / window.innerHeight) * 2 - 1;
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("pointermove", onMove, { passive: true });

  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    window.removeEventListener("pointermove", onMove);
    attached = false;
  };
}

export default scroll;
