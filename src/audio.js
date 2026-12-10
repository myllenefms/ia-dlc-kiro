// Sound loading and playback with HTMLAudioElement.
// Browsers block audio until the user interacts, so play() does nothing before unlock(),
// which main.js calls on the first key press. A playback failure never stops the game.

function load(url) {
  try {
    const element = new Audio(url);
    element.preload = 'auto';
    return element;
  } catch {
    return null;
  }
}

/** Creates the audio player. Names accepted by play(): 'jump' and 'gameOver'. */
export function createAudio({ jumpUrl, gameOverUrl }) {
  const sounds = { jump: load(jumpUrl), gameOver: load(gameOverUrl) };
  let unlocked = false;
  let enabled = true;

  return {
    /** Allows playback. Call it from a user gesture (first key press). */
    unlock() {
      unlocked = true;
    },

    /** Plays a sound from the start. Does nothing while locked or muted. */
    play(name) {
      const sound = sounds[name];
      if (!enabled || !unlocked || !sound) return;
      try {
        sound.currentTime = 0;
        const result = sound.play();
        if (result && typeof result.catch === 'function') result.catch(() => {});
      } catch {
        // Ignored on purpose: sound is optional.
      }
    },

    /** Turns sound on or off. Turning it off stops any sound that is playing. */
    setEnabled(value) {
      enabled = Boolean(value);
      if (enabled) return;
      for (const sound of Object.values(sounds)) {
        if (!sound) continue;
        try {
          sound.pause();
          sound.currentTime = 0;
        } catch {
          // Ignored on purpose.
        }
      }
    },
  };
}
