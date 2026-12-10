"use strict";

const curtainIntro = document.querySelector("#curtain-intro");
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  curtainIntro.hidden = false;
  requestAnimationFrame(() => {
    curtainIntro.classList.add("opening");
    window.dispatchEvent(new Event("auditoriumopening"));
  });
  curtainIntro.addEventListener("animationend", event => {
    if (event.target === curtainIntro) curtainIntro.hidden = true;
  });
  window.setTimeout(() => { curtainIntro.hidden = true; }, 6500);
} else {
  window.setTimeout(() => window.dispatchEvent(new Event("auditoriumopening")), 0);
}

const eventTime = new Date(document.querySelector(".schedule time").dateTime);
const streamTime = new Date(document.querySelectorAll(".schedule time")[1].dateTime);
const localTime = document.querySelector("#local-time");
const localDate = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const localClock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", timeZoneName: "short" });
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "your timezone";
localTime.textContent = `Your local time (${zone})\nJoin ${localDate.format(eventTime)} at ${localClock.format(eventTime)}\nYouTube starts ${localDate.format(streamTime)} at ${localClock.format(streamTime)}`;
localTime.hidden = false;

const ambientAudio = document.querySelector("#ambient-audio");
const musicToggle = document.querySelector("#music-toggle");
const ambientStatus = document.querySelector("#ambient-status");
let musicEnded = false;

function stopMusic() {
  musicEnded = true;
  ambientAudio.pause();
  ambientAudio.currentTime = 0;
  musicToggle.disabled = true;
  musicToggle.textContent = "Music ended";
  musicToggle.setAttribute("aria-pressed", "false");
  ambientStatus.textContent = "The ceremony is beginning";
}

function startWaitingMusic() {
  if (musicEnded) return;
  ambientAudio.volume = 0.4;
  ambientAudio.play().then(() => {
    if (musicEnded) {
      ambientAudio.pause();
    } else {
      musicToggle.textContent = "Pause music";
      musicToggle.setAttribute("aria-pressed", "true");
      ambientStatus.textContent = "Music in the auditorium";
    }
  }).catch(() => {
    ambientStatus.textContent = "Press Play music to hear the auditorium";
  });
}

if (Date.now() >= streamTime.getTime()) {
  stopMusic();
} else {
  window.setTimeout(stopMusic, streamTime.getTime() - Date.now());
  window.addEventListener("auditoriumopening", startWaitingMusic, { once: true });
}

musicToggle.addEventListener("click", async () => {
  if (musicEnded) return;
  if (!ambientAudio.paused) {
    ambientAudio.pause();
    musicToggle.textContent = "Play music";
    musicToggle.setAttribute("aria-pressed", "false");
    ambientStatus.textContent = "Music paused";
    return;
  }
  try {
    await ambientAudio.play();
    if (musicEnded) {
      ambientAudio.pause();
      return;
    }
    musicToggle.textContent = "Pause music";
    musicToggle.setAttribute("aria-pressed", "true");
    ambientStatus.textContent = "Soft music in the auditorium";
  } catch {
    ambientStatus.textContent = "Your browser couldn’t start the music";
  }
});

document.querySelector(".youtube-link").addEventListener("click", () => ambientAudio.pause());

// YouTube's player state provides the earliest signal that the ceremony has started on this page.
const streamStatus = document.querySelector("#stream-status");
window.onYouTubeIframeAPIReady = () => {
  new YT.Player("ceremony-player", {
    events: {
      onReady(event) {
        if (event.target.getPlayerState() === YT.PlayerState.PLAYING) stopMusic();
      },
      onStateChange(event) {
        if (event.data === YT.PlayerState.PLAYING) {
          stopMusic();
          streamStatus.hidden = true;
        }
      },
      onError(event) {
        streamStatus.hidden = false;
        if (event.data === 101 || event.data === 150) {
          streamStatus.textContent = "The ceremony organizer has disabled playback on other websites. Use Open on YouTube above to watch the official stream.";
        } else if (event.data === 153) {
          streamStatus.textContent = "YouTube needs a published web address to identify this player. Open the site on its GitHub Pages URL, or use Open on YouTube above.";
        } else {
          streamStatus.textContent = "YouTube couldn’t load the stream here. Use Open on YouTube above to watch the official stream.";
        }
      }
    }
  });
};
const iframeApi = document.createElement("script");
iframeApi.src = "https://www.youtube.com/iframe_api";
iframeApi.async = true;
document.head.append(iframeApi);

const fullscreenButton = document.querySelector("#fullscreen");
const player = document.querySelector(".player");
fullscreenButton.addEventListener("click", async () => {
  try {
    if (player.requestFullscreen) {
      await player.requestFullscreen();
    } else if (player.webkitRequestFullscreen) {
      player.webkitRequestFullscreen();
    } else {
      throw new Error("Full screen is unavailable here. Use the YouTube player’s full-screen control.");
    }
  } catch {
    streamStatus.textContent = "Use the YouTube player’s full-screen control to expand the video.";
    streamStatus.hidden = false;
  }
});

const screenshotButton = document.querySelector("#screenshot");
const stopButton = document.querySelector("#stop-capture");
const screenshotHelp = document.querySelector("#screenshot-help");
const deviceHelp = document.querySelector("#device-help");
const captureStatus = document.querySelector("#capture-status");
const mobileScreenshotTip = document.querySelector("#mobile-screenshot-tip");
const isIPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(navigator.userAgent);
const isPhoneOrTablet = isIPhone || isAndroid;
if (isPhoneOrTablet) {
  screenshotButton.setAttribute("aria-label", "How to screenshot");
  screenshotButton.title = "How to screenshot";
  screenshotHelp.textContent = "Tap for your phone’s screenshot shortcut.";
}
const media = navigator.mediaDevices;
const captureHandle = typeof media?.setCaptureHandleConfig === "function"
  ? crypto.randomUUID()
  : null;

// The handle lets supporting browsers confirm that the selected tab is this page.
if (captureHandle) {
  media.setCaptureHandleConfig({
    handle: captureHandle,
    permittedOrigins: [location.origin]
  });
}

let capture = null;

function announceCapture(message) {
  captureStatus.hidden = false;
  captureStatus.textContent = message;
}

function stopSharing() {
  if (capture) {
    capture.stream.getTracks().forEach(track => track.stop());
    capture.video.srcObject = null;
    capture = null;
  }
  stopButton.hidden = true;
}

async function startSharing() {
  const stream = await media.getDisplayMedia({
    video: { displaySurface: "browser" },
    audio: false,
    preferCurrentTab: true,
    surfaceSwitching: "exclude"
  });
  const track = stream.getVideoTracks()[0];
  const surface = track?.getSettings().displaySurface;
  const readHandle = typeof track?.getCaptureHandle === "function";
  if (!track || (surface && surface !== "browser") ||
      (captureHandle && readHandle && track.getCaptureHandle()?.handle !== captureHandle)) {
    stream.getTracks().forEach(item => item.stop());
    throw new Error("Choose this graduation tab, then click Save screenshot again.");
  }

  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;
  capture = { stream, video };
  track.addEventListener("ended", () => {
    if (capture?.stream === stream) {
      stopSharing();
      announceCapture("Screen sharing ended.");
    }
  }, { once: true });

  // Stop capture if the shared surface changes, even if the browser offers to switch it.
  track.addEventListener("capturehandlechange", () => {
    if (capture?.stream === stream && track.getCaptureHandle()?.handle !== captureHandle) {
      stopSharing();
      announceCapture("The shared tab changed. Choose the graduation tab to save another screenshot.");
    }
  });

  let timeout;
  try {
    await Promise.race([
      video.play(),
      new Promise((_, reject) => {
        timeout = window.setTimeout(() => reject(new Error("The browser didn’t provide a screenshot. Please try again.")), 5000);
      })
    ]);
  } catch (error) {
    stopSharing();
    throw error;
  } finally {
    clearTimeout(timeout);
  }
  if (capture?.stream === stream) stopButton.hidden = false;
}

async function saveScreenshot() {
  if (isPhoneOrTablet) {
    mobileScreenshotTip.hidden = false;
    mobileScreenshotTip.textContent = isIPhone
      ? "iPhone: press the Side button and Volume Up together while Simran is on screen. If your iPhone has a Home button, press Home and the Side or Top button together."
      : "Android: press Power and Volume Down together while Simran is on screen. On some phones, you can also use Screenshot in Quick Settings.";
    return;
  }
  if (!media?.getDisplayMedia) {
    deviceHelp.open = true;
    announceCapture("Use your device’s screenshot shortcut to capture the ceremony.");
    return;
  }

  screenshotButton.disabled = true;
  try {
    if (!capture) await startSharing();
    const video = capture?.video;
    if (!video?.videoWidth || !video.videoHeight) {
      throw new Error("The screenshot isn’t ready. Please try again.");
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("The screenshot couldn’t be saved. Please try again.");

    const url = URL.createObjectURL(blob);
    const download = document.createElement("a");
    download.href = url;
    download.download = `simran-graduation-${new Date().toISOString().replace(/[:.]/g, "-")}.png`;
    document.body.append(download);
    download.click();
    download.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    announceCapture("Screenshot downloaded.");
  } catch (error) {
    deviceHelp.open = true;
    if (error instanceof DOMException) {
      announceCapture("Tab capture was canceled or unavailable. Try again or use your device’s screenshot shortcut.");
    } else {
      announceCapture(error.message);
    }
  } finally {
    screenshotButton.disabled = false;
  }
}

if (!media?.getDisplayMedia) {
  screenshotHelp.textContent = "Use your device’s screenshot shortcut to capture the ceremony.";
}
screenshotButton.addEventListener("click", saveScreenshot);
stopButton.addEventListener("click", () => {
  stopSharing();
  announceCapture("Screen sharing stopped.");
});
window.addEventListener("pagehide", stopSharing);

const confetti = document.querySelector("#confetti");
const celebrateButton = document.querySelector("#celebrate");
const celebrationStatus = document.querySelector("#celebration-status");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const colors = ["#f7b6cc", "#f1c576", "#fff2d4", "#bc91de", "#a9d8cb", "#cc6b91"];
const celebrationLength = 3000;
let animationFrame;
let clearCelebration;

function throwConfetti() {
  cancelAnimationFrame(animationFrame);
  clearTimeout(clearCelebration);
  confetti.hidden = false;
  celebrationStatus.textContent = "Confetti! Congratulations, Simran!";

  const context = confetti.getContext("2d");
  const start = performance.now();
  const particles = Array.from({ length: 125 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    drift: Math.random() * 70 - 35,
    fall: 42 + Math.random() * 125,
    size: 4 + Math.random() * 7,
    rotation: Math.random() * Math.PI * 2,
    spin: Math.random() * 6 - 3,
    color: colors[i % colors.length]
  }));
  const stop = () => {
    cancelAnimationFrame(animationFrame);
    confetti.hidden = true;
    celebrationStatus.textContent = "";
  };

  function draw(now) {
    const elapsed = Math.max(0, now - start);
    const width = window.innerWidth;
    const height = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    if (confetti.width !== Math.round(width * scale) || confetti.height !== Math.round(height * scale)) {
      confetti.width = Math.round(width * scale);
      confetti.height = Math.round(height * scale);
    }
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    const still = reducedMotion.matches;
    const seconds = still ? 0 : elapsed / 1000;
    context.globalAlpha = still ? .9 : Math.min(1, (celebrationLength - elapsed) / 330);
    for (const piece of particles) {
      const x = ((piece.x * width + piece.drift * seconds) % width + width) % width;
      const y = (piece.y * height + piece.fall * seconds) % height;
      context.save();
      context.translate(x, y);
      context.rotate(piece.rotation + piece.spin * seconds);
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * .62);
      context.restore();
    }
    if (elapsed < celebrationLength) animationFrame = requestAnimationFrame(draw);
  }

  draw(start);
  clearCelebration = window.setTimeout(stop, celebrationLength);
}

celebrateButton.addEventListener("click", throwConfetti);
