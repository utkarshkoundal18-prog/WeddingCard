let ytPlayer = null;
let ytReady = false;
let pendingPlay = false;
let needsUnmuteOnGesture = false;

const VIDEO_ID = 'UUZQuNNUFdU';

function attemptStartPlayback(fromUserGesture) {
  if (!ytReady || !ytPlayer) {
    pendingPlay = true;
    return;
  }

  try {
    ytPlayer.unMute();
    ytPlayer.setVolume(85);
    ytPlayer.playVideo();
  } catch (err) {
    console.warn('YouTube playback error:', err);
  }

  if (!fromUserGesture) {
    setTimeout(() => {
      if (!ytPlayer || typeof ytPlayer.getPlayerState !== 'function') return;
      const state = ytPlayer.getPlayerState();
      if (state !== YT.PlayerState.PLAYING && state !== YT.PlayerState.BUFFERING) {
        ytPlayer.mute();
        ytPlayer.playVideo();
        needsUnmuteOnGesture = true;
      }
    }, 700);
  }
}

function initYouTubePlayer() {
  if (ytPlayer || !window.YT || !window.YT.Player) return;

  const playerVars = {
    autoplay: 0,
    controls: 0,
    disablekb: 1,
    fs: 0,
    loop: 1,
    playlist: VIDEO_ID,
    playsinline: 1,
    rel: 0,
    modestbranding: 1,
  };

  if (window.location.protocol.startsWith('http')) {
    playerVars.origin = window.location.origin;
  }

  ytPlayer = new YT.Player('yt-player', {
    height: '220',
    width: '220',
    videoId: VIDEO_ID,
    playerVars,
    events: {
      onReady: () => {
        ytReady = true;
        ytPlayer.setVolume(85);
        if (pendingPlay) {
          pendingPlay = false;
          attemptStartPlayback(false);
        }
      },
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.ENDED) {
          ytPlayer.seekTo(0, true);
          ytPlayer.playVideo();
        }
      },
      onError: (event) => {
        console.warn('YouTube Player Error Code:', event.data);
        window.__ytError = event.data;
      },
    },
  });
}

window.onYouTubeIframeAPIReady = initYouTubePlayer;
if (window.YT && window.YT.Player) {
  initYouTubePlayer();
}

document.addEventListener('DOMContentLoaded', () => {
  const entranceOverlay = document.getElementById('entrance-overlay');
  const openInviteBtn = document.getElementById('open-invite-btn');

  let inviteOpened = false;

  const unlockAudioOnGesture = () => {
    if (!inviteOpened || !ytReady || !ytPlayer) return;
    if (needsUnmuteOnGesture || ytPlayer.isMuted()) {
      ytPlayer.unMute();
      ytPlayer.setVolume(85);
      ytPlayer.playVideo();
      needsUnmuteOnGesture = false;
    } else if (
      typeof ytPlayer.getPlayerState === 'function' &&
      ytPlayer.getPlayerState() !== YT.PlayerState.PLAYING &&
      ytPlayer.getPlayerState() !== YT.PlayerState.BUFFERING
    ) {
      ytPlayer.playVideo();
    }
  };

  document.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
  document.addEventListener('touchstart', unlockAudioOnGesture, { passive: true });

  // Typewriter Helpers
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const typePlainText = async (el, text, speed, stopCheck) => {
    const textSpan = document.createElement('span');
    const cursor = document.createElement('span');
    cursor.className = 'type-cursor';
    el.innerHTML = '';
    el.appendChild(textSpan);
    el.appendChild(cursor);

    for (let i = 0; i < text.length; i++) {
      if (stopCheck && stopCheck()) {
        cursor.remove();
        return;
      }
      textSpan.textContent += text[i];
      await wait(speed);
    }
    cursor.remove();
  };

  const typeCoupleNames = async (el, speed, ampClass, stopCheck) => {
    const part1 = document.createElement('span');
    const amp = document.createElement('span');
    amp.className = ampClass;
    const part2 = document.createElement('span');
    const cursor = document.createElement('span');
    cursor.className = 'type-cursor';

    el.innerHTML = '';
    el.appendChild(part1);
    el.appendChild(amp);
    el.appendChild(part2);
    el.appendChild(cursor);

    const first = 'Akhilesh ';
    for (let i = 0; i < first.length; i++) {
      if (stopCheck && stopCheck()) {
        cursor.remove();
        return;
      }
      part1.textContent += first[i];
      await wait(speed);
    }

    amp.textContent = '&';
    await wait(speed * 1.4);

    const second = ' Priya';
    for (let i = 0; i < second.length; i++) {
      if (stopCheck && stopCheck()) {
        cursor.remove();
        return;
      }
      part2.textContent += second[i];
      await wait(speed);
    }

    cursor.remove();
  };

  const startEntranceTypewriter = async () => {
    const shlokaEl = document.getElementById('ent-shloka');
    const subtitleEl = document.getElementById('ent-subtitle');
    const namesEl = document.getElementById('ent-names');
    const dateEl = document.getElementById('ent-date');
    const isStopped = () => inviteOpened;

    await wait(250);
    if (isStopped()) return;
    await typePlainText(shlokaEl, shlokaEl.dataset.text, 35, isStopped);
    if (isStopped()) return;
    await wait(120);
    await typePlainText(subtitleEl, subtitleEl.dataset.text, 28, isStopped);
    if (isStopped()) return;
    await wait(140);
    await typeCoupleNames(namesEl, 60, 'amp', isStopped);
    if (isStopped()) return;
    await wait(140);
    await typePlainText(dateEl, dateEl.dataset.text, 24, isStopped);
  };

  const startHeroTypewriter = async () => {
    const blessingEl = document.getElementById('tw-blessing');
    const namesEl = document.getElementById('tw-names');
    const taglineEl = document.getElementById('tw-tagline');
    const staggerEls = document.querySelectorAll('.hero-stagger');

    await wait(350);
    await typePlainText(blessingEl, blessingEl.dataset.text, 28);
    await wait(160);
    await typeCoupleNames(namesEl, 65, 'script-amp');
    await wait(180);
    await typePlainText(taglineEl, taglineEl.dataset.text, 22);

    staggerEls.forEach((el, idx) => {
      setTimeout(() => {
        el.classList.add('show');
      }, idx * 180);
    });
  };

  // Start initial frontpage typewriter effect right on load
  startEntranceTypewriter();

  // Open Invitation Curtain -> Start Song + Hero Typewriter Animation
  openInviteBtn.addEventListener('click', () => {
    if (inviteOpened) return;
    inviteOpened = true;
    entranceOverlay.classList.add('opened');
    attemptStartPlayback(true);
    startHeroTypewriter();
  });

  // Live Countdown to 18 January 2027, 11:00 AM IST
  const targetDate = new Date('2027-01-18T11:00:00+05:30').getTime();
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minsEl = document.getElementById('minutes');
  const secsEl = document.getElementById('seconds');

  const updateCountdown = () => {
    const now = Date.now();
    const diff = targetDate - now;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minsEl.textContent = String(mins).padStart(2, '0');
    secsEl.textContent = String(secs).padStart(2, '0');
  };

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Scroll Reveal Observer
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  reveals.forEach((el) => observer.observe(el));

  // Floating 24K Gold & Warm Champagne Bokeh Particles Canvas
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const createParticles = () => {
    const count = Math.min(55, Math.floor(window.innerWidth / 24));
    particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.8 + 1.0,
      speedY: Math.random() * 0.45 + 0.15,
      speedX: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.55 + 0.25,
      color: idx % 2 === 0 ? '212, 168, 67' : '243, 198, 95',
    }));
  };

  createParticles();

  const animateParticles = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.y -= p.speedY;
      p.x += p.speedX;
      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(animateParticles);
  };

  animateParticles();
});
