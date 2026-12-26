async ({ scene, fps, contain }) => {
  const root = document.querySelector("[data-journey]");
  const hold = root.querySelector(".sj-frame-hold");
  const data = { ...root.dataset };
  const video = [...root.querySelectorAll("video")].find(
    (v) => v.dataset.sjScene === scene,
  );
  if (data.frameScenes !== scene || !video || data.pending !== "false")
    throw Error("Expected one committed plate for " + scene);
  const path = new URL(video.currentSrc).pathname;
  const crop = JSON.parse(data.frameSourceCrops)[0];
  const frame = Number(data.frameIndices);
  const seek = Number(data.frameMediaTimeEstimates);
  const src = document.createElement("video");
  src.muted = true;
  src.playsInline = true;
  src.preload = "auto";
  const once = (element, type) =>
    new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        cleanup();
        reject(Error("Independent decoder timed out at " + type));
      }, 12000);
      const cleanup = () => {
        clearTimeout(timeout);
        element.removeEventListener(type, success);
        element.removeEventListener("error", failure);
      };
      const success = () => {
        cleanup();
        resolve();
      };
      const failure = () => {
        cleanup();
        reject(Error("Independent decoder failed at " + type));
      };
      element.addEventListener(type, success);
      element.addEventListener("error", failure);
    });
  src.style.cssText =
    "position:fixed;left:0;top:0;width:2px;height:2px;opacity:0.001;pointer-events:none";
  document.body.append(src);
  const load = once(src, "loadeddata");
  src.src = video.currentSrc;
  await load;
  const ready = once(src, "seeked");
  const presented = new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(Error("Reference video received no presented frame")),
      8000,
    );
    const next = () =>
      src.requestVideoFrameCallback((_, m) => {
        // WebKit may update currentTime before the first decoded frame is
        // replaced. A callback for that old frame cannot prove this seek.
        // Accept both the frame PTS and an in-frame presentation timestamp.
        const presentedFrame = Math.floor(m.mediaTime * fps + 1e-4);
        if (
          Math.abs(src.currentTime - seek) < 0.0011 &&
          presentedFrame === frame
        ) {
          clearTimeout(timer);
          resolve(m.mediaTime);
        } else next();
      });
    next();
  });
  src.currentTime = seek;
  const [, shownTime] = await Promise.all([ready, presented]);
  const plate = document.createElement("canvas");
  plate.width = crop.sourceWidth;
  plate.height = crop.sourceHeight;
  plate
    .getContext("2d", { alpha: false })
    .drawImage(src, 0, 0, plate.width, plate.height);
  const ref = document.createElement("canvas");
  ref.width = hold.width;
  ref.height = hold.height;
  const ctx = ref.getContext("2d", { alpha: false });
  if (contain && ref.width < ref.height) {
    const scale = Math.min(
      ref.width / src.videoWidth,
      ref.height / src.videoHeight,
    );
    const w = src.videoWidth * scale,
      h = src.videoHeight * scale;
    ctx.fillStyle = "#02050d";
    ctx.fillRect(0, 0, ref.width, ref.height);
    ctx.drawImage(plate, (ref.width - w) / 2, (ref.height - h) / 2, w, h);
  } else {
    ctx.drawImage(
      plate,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      ref.width,
      ref.height,
    );
  }
  const pixels = (source) => {
    const tiny = document.createElement("canvas");
    tiny.width = 96;
    tiny.height = 144;
    const c = tiny.getContext("2d", { willReadFrequently: true });
    c.drawImage(source, 0, 0, tiny.width, tiny.height);
    return c.getImageData(0, 0, tiny.width, tiny.height).data;
  };
  const a = pixels(hold),
    b = pixels(ref);
  let sum = 0,
    lit = 0;
  for (let i = 0; i < a.length; i += 4) {
    sum +=
      Math.abs(a[i] - b[i]) +
      Math.abs(a[i + 1] - b[i + 1]) +
      Math.abs(a[i + 2] - b[i + 2]);
    if (Math.max(a[i], a[i + 1], a[i + 2]) > 8) lit++;
  }
  const actualTime =
    data.frameMediaTimes === "unverified" ? null : Number(data.frameMediaTimes);
  const result = {
    scene,
    frame,
    pending: data.pending === "true",
    media_error: video.error?.code || null,
    source: path,
    reference_seek: seek,
    reference_mae: sum / ((3 * a.length) / 4),
    nonblack_ratio: lit / (a.length / 4),
    dimensions: [ref.width, ref.height],
    runtime_evidence: data.frameEvidence,
    reference_decode: "independent HTMLVideoElement from original HTTP source",
    reference_media_time: shownTime,
    source_dimensions: [src.videoWidth, src.videoHeight],
    runtime_input: [plate.width, plate.height],
    runtime_media_time: actualTime,
    evidence: data.frameMediaTimeEvidence,
    reference_sample: [96, 144],
  };
  src.remove();
  src.removeAttribute("src");
  src.load();
  return result;
};
