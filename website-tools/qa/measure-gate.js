() => {
  const gate = document.querySelector(".prison-scene");
  const leaves = [...gate.querySelectorAll(".prison-shutter > i")];
  const button =
    gate.querySelector('[data-step="previous"]') ||
    document.querySelector('[data-step="previous"]');
  if (leaves.length !== 2 || !button)
    throw Error("The sliding door has no measurable pair of leaves");
  const sample = () => {
    const values = leaves.map((el) => {
      const t = getComputedStyle(el).transform,
        m = new DOMMatrix(t === "none" ? undefined : t);
      return {
        x: m.m41,
        y: m.m42,
        z: m.m43,
        xx: m.m11,
        zx: m.m13,
        xz: m.m31,
        width: el.getBoundingClientRect().width,
      };
    });
    return {
      t: performance.now(),
      closed: gate.dataset.closing === "true",
      left: values[0],
      right: values[1],
    };
  };
  const open = sample(),
    points = [];
  let raf, watch;
  // Capture the real CSS transforms in the animation caused by the user's click.
  const finished = new Promise((resolve, reject) => {
    const start = () => {
      // A compositor can finish a transition between two main-thread RAFs.
      // Sample its actual transform at the state change and native end event as well.
      let closedSeen = false, done = false;
      const captureBoundary = () => {
        if (done) return;
        const p = sample();
        points.push(p);
        closedSeen ||= Math.abs(p.left.x) <= 2 && Math.abs(p.right.x) <= 2;
        if (closedSeen && !p.closed && Math.abs(p.left.x - open.left.x) <= 2 &&
            Math.abs(p.right.x - open.right.x) <= 2) finish();
      };
      const observer = new MutationObserver(captureBoundary);
      observer.observe(gate, { attributes: true, attributeFilter: ["data-closing"] });
      leaves.forEach((leaf) => leaf.addEventListener("transitionend", captureBoundary));
      const observe = () => {
        captureBoundary();
        if (!done) raf = requestAnimationFrame(observe);
      };
      function finish() {
        if (done) return;
        done = true;
        clearTimeout(watch);
        cancelAnimationFrame(raf);
        observer.disconnect();
        leaves.forEach((leaf) => leaf.removeEventListener("transitionend", captureBoundary));
        const closing = points.filter((p) => p.closed),
          reopened = points.at(-1);
        const flat = points.every((p) =>
          [p.left, p.right].every(
            (m) =>
              Math.abs(m.xx - 1) < 0.005 &&
              Math.abs(m.zx) + Math.abs(m.xz) + Math.abs(m.z) + Math.abs(m.y) <
                0.01,
          ),
        );
        const closest = points.reduce(
          (best, p) =>
            !best ||
            Math.abs(p.left.x) + Math.abs(p.right.x) <
              Math.abs(best.left.x) + Math.abs(best.right.x)
              ? p
              : best,
          null,
        );
        if (
          !closest ||
          !reopened ||
          !closing.length ||
          !flat ||
          open.left.x >= -5 ||
          open.right.x <= 5 ||
          Math.abs(closest.left.x) > 2 ||
          Math.abs(closest.right.x) > 2 ||
          reopened.closed ||
          Math.abs(reopened.left.x - open.left.x) > 2 ||
          Math.abs(reopened.right.x - open.right.x) > 2
        ) {
          reject(
            Error(
              "Door did not slide horizontally in and out: " +
                JSON.stringify({
                  open,
                  closest,
                  reopened,
                  flat,
                  samples: points.length,
                }),
            ),
          );
        } else
          resolve({ open, closest, reopened, flat, samples: points.length });
      }
      watch = setTimeout(finish, 4600);
      observe();
    };
    button.addEventListener("click", start, { once: true, capture: true });
  });
  // Keep the promise as an object so Playwright can click the real button before awaiting it.
  return { finished };
};
