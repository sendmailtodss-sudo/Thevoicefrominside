async ({ png, contain }) => {
  const root = document.querySelector("[data-journey]"),
    hold = root.querySelector(".sj-frame-hold");
  const image = new Image();
  image.src = png;
  await image.decode();
  const crop = JSON.parse(root.dataset.frameSourceCrops)[0],
    plate = document.createElement("canvas"),
    ref = document.createElement("canvas");
  plate.width = crop.sourceWidth;
  plate.height = crop.sourceHeight;
  plate.getContext("2d").drawImage(image, 0, 0, plate.width, plate.height);
  ref.width = hold.width;
  ref.height = hold.height;
  const c = ref.getContext("2d");
  if (contain && ref.width < ref.height) {
    c.fillStyle = "#02050d";
    c.fillRect(0, 0, ref.width, ref.height);
    const scale = Math.min(ref.width / plate.width, ref.height / plate.height),
      w = plate.width * scale,
      h = plate.height * scale;
    c.drawImage(plate, (ref.width - w) / 2, (ref.height - h) / 2, w, h);
  } else
    c.drawImage(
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
  const values = (source) => {
    const tiny = document.createElement("canvas");
    tiny.width = 96;
    tiny.height = 144;
    const c = tiny.getContext("2d");
    c.drawImage(source, 0, 0, 96, 144);
    return c.getImageData(0, 0, 96, 144).data;
  };
  const a = values(hold),
    b = values(ref);
  let mae = 0,
    ax = 0,
    bx = 0,
    ab = 0,
    a2 = 0,
    b2 = 0;
  for (let i = 0; i < a.length; i += 4) {
    mae +=
      Math.abs(a[i] - b[i]) +
      Math.abs(a[i + 1] - b[i + 1]) +
      Math.abs(a[i + 2] - b[i + 2]);
    const x = 0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2],
      y = 0.2126 * b[i] + 0.7152 * b[i + 1] + 0.0722 * b[i + 2];
    ax += x;
    bx += y;
    ab += x * y;
    a2 += x * x;
    b2 += y * y;
  }
  const n = a.length / 4;
  return {
    rgb_mae: mae / (n * 3),
    luma_correlation:
      (ab - (ax * bx) / n) /
      Math.sqrt((a2 - (ax * ax) / n) * (b2 - (bx * bx) / n)),
  };
};
