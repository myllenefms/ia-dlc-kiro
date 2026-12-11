// Bootstrap: canvas, keyboard, game loop and storage. Game rules live in src/game/.
import { createInitialState, update } from './game/game.js';
import { parseHighScore, parseSoundSetting } from './game/settings.js';
import {
  parseStats, recordMatch, statsForDay, serializeStats,
} from './game/stats.js';
import {
  HIGH_SCORE_KEY, SOUND_KEY, STATS_KEY, MAX_DT,
} from './game/config.js';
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

// The local date as YYYY-MM-DD. It lives here because src/game/ must not read the clock.
function todayLocal() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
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
  let stats = parseStats(readStorage(STATS_KEY)); // daily counters, validated like any stored text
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
      // Read the storage again first, so a second open tab does not erase this tab's count
      // (or the other way around). If the storage is not available, use the count in memory.
      const stored = readStorage(STATS_KEY);
      stats = recordMatch(stored === null ? stats : parseStats(stored), todayLocal(), state.score);
      writeStorage(STATS_KEY, serializeStats(stats));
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

    renderer.render(state, {
      dt: Math.min(dt, MAX_DT), soundOn, dayCounts: statsForDay(stats, todayLocal()),
    });
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

start();
