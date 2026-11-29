/** Media Session API — lock-screen / notification controls where the browser supports them. */

export function setMediaSession(opts: {
  title: string;
  artist?: string;
  playing: boolean;
  onPause?: () => void;
  onPlay?: () => void;
  onStop?: () => void;
}) {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;

  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: opts.title,
      artist: opts.artist ?? "Quietide",
      album: "Quietide",
      artwork: [
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    });

    navigator.mediaSession.playbackState = opts.playing ? "playing" : "paused";

    if (opts.onPlay) {
      navigator.mediaSession.setActionHandler("play", () => opts.onPlay?.());
    }
    if (opts.onPause) {
      navigator.mediaSession.setActionHandler("pause", () => opts.onPause?.());
    }
    if (opts.onStop) {
      navigator.mediaSession.setActionHandler("stop", () => opts.onStop?.());
    }
  } catch {
    /* unsupported action handlers on some platforms */
  }
}

export function clearMediaSession() {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  try {
    navigator.mediaSession.metadata = null;
    navigator.mediaSession.playbackState = "none";
    navigator.mediaSession.setActionHandler("play", null);
    navigator.mediaSession.setActionHandler("pause", null);
    navigator.mediaSession.setActionHandler("stop", null);
  } catch {
    /* */
  }
}
