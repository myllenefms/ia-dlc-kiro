// Bootstrap: canvas, keyboard, game loop and storage. Game rules live in src/game/.
import { createInitialState, update } from './game/game.js';
import { parseHighScore, parseSoundSetting } from './game/settings.js';
import { HIGH_SCORE_KEY, SOUND_KEY, MAX_DT } from './game/config.js';
import { createRenderer } from './render/renderer.js';
import { createAudio } from './audio.js';

// localStorage can throw (blocked, private mode, quota). The game must keep working.
function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignored on purpose: the value then only lives for this session.
  }
}

function showError(message) {
  const paragraph = document.createElement('p');
  paragraph.textContent = message;
  paragraph.style.color = '#ffffff';
  document.body.append(paragraph);
}

function start() {
  const canvas = document.getElementById('game');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx) {
    showError('Não foi possível iniciar o jogo: o navegador não oferece o canvas 2D.');
    return;
  }

  const ghostImage = new Image();
  ghostImage.src = 'assets/ghosty.png';

  const audio = createAudio({ jumpUrl: 'assets/jump.wav', gameOverUrl: 'assets/game_over.wav' });
  const renderer = createRenderer(ctx, { ghostImage });

  let soundOn = parseSoundSetting(readStorage(SOUND_KEY));
  audio.setEnabled(soundOn);
  let state = createInitialState(parseHighScore(readStorage(HIGH_SCORE_KEY)));
  let flapPressed = false;
  let lastTime = null;

  window.addEventListener('keydown', (event) => {
    audio.unlock(); // the first key press allows sound (browser autoplay policy)
    if (event.code === 'Space') {
      event.preventDefault(); // do not scroll the page
      if (!event.repeat) flapPressed = true; // holding the key does not repeat the flap
    } else if (event.code === 'KeyM' && !event.repeat
      && !event.ctrlKey && !event.metaKey && !event.altKey) {
      soundOn = !soundOn;
      audio.setEnabled(soundOn);
      writeStorage(SOUND_KEY, soundOn ? '1' : '0');
    }
  });

  // After the tab was hidden the first dt must not include the time away.
  document.addEventListener('visibilitychange', () => {
    lastTime = null;
  });

  function handleEvent(name) {
    if (name === 'flap') {
      audio.play('jump');
    } else if (name === 'gameOver') {
      audio.play('gameOver');
      writeStorage(HIGH_SCORE_KEY, String(state.highScore));
    }
  }

  function frame(now) {
    const dt = lastTime === null ? 0 : (now - lastTime) / 1000;
    lastTime = now;

    const input = { flap: flapPressed };
    flapPressed = false;

    const result = update(state, dt, input, Math.random);
    state = result.state;
    result.events.forEach(handleEvent);

    renderer.render(state, { dt: Math.min(dt, MAX_DT), soundOn });
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

start();
