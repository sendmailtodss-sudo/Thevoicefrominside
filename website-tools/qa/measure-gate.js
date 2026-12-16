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
      const observe = () => {
        points.push(sample());
        raf = requestAnimationFrame(observe);
      };
      observe();
      watch = setTimeout(() => {
        cancelAnimationFrame(raf);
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
        const closest = closing.reduce(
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
          !flat ||
          open.left.x >= -5 ||
          open.right.x <= 5 ||
          closest.left.x <= open.left.x + Math.abs(open.left.x) * 0.5 ||
          closest.right.x >= open.right.x - Math.abs(open.right.x) * 0.5 ||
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
      }, 1600);
    };
    button.addEventListener("click", start, { once: true, capture: true });
  });
  // Keep the promise as an object so Playwright can click the real button before awaiting it.
  return { finished };
};
