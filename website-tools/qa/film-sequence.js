async ({ media }) => {
  const results = [];
  for (const { id, src, seconds } of media) {
    const player = document.createElement("video");
    player.muted = true;
    player.playsInline = true;
    player.preload = "auto";
    player.style.cssText =
      "position:fixed;bottom:0;left:0;width:3px;height:3px;pointer-events:none";
    document.body.append(player);
    try {
      const decoded = new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => reject(Error(id + " failed to decode within 12 seconds")),
          12000,
        );
        player.onloadeddata = () => {
          clearTimeout(timer);
          resolve();
        };
        player.onerror = () => {
          clearTimeout(timer);
          reject(Error(id + " MediaError " + player.error?.code));
        };
      });
      player.src = src;
      player.load();
      await decoded;
      if (
        !Number.isFinite(player.duration) ||
        Math.abs(player.duration - seconds) > 0.051 ||
        player.readyState < 2 ||
        !player.videoWidth ||
        !player.videoHeight
      ) {
        throw Error(
          id +
            " has mismatched duration or unavailable picture: " +
            player.duration +
            " vs " +
            seconds,
        );
      }
      results.push({
        id,
        src,
        duration: player.duration,
        expected_duration: seconds,
        ready_state: player.readyState,
        width: player.videoWidth,
        height: player.videoHeight,
        media_error: player.error?.code || null,
      });
    } finally {
      player.onloadeddata = player.onerror = null;
      player.removeAttribute("src");
      player.load();
      player.remove();
    }
  }
  return results;
};
