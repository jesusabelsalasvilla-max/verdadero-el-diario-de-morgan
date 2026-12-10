document.addEventListener('DOMContentLoaded', () => {
  const AUDIO_FILE = 'assets/audio/tema.mp3';

  const newsFeed = document.getElementById('newsFeed');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const searchCounter = document.getElementById('searchCounter');
  const noResults = document.getElementById('noResults');
  const morganLogoBtn = document.getElementById('morganLogoBtn');
  const newsCooOverlay = document.getElementById('newsCooOverlay');

  const bgMusic = document.getElementById('bgMusic');
  const playAudioBtn = document.getElementById('playAudioBtn');
  const pauseAudioBtn = document.getElementById('pauseAudioBtn');
  const stopAudioBtn = document.getElementById('stopAudioBtn');
  const rewindAudioBtn = document.getElementById('rewindAudioBtn');
  const audioSeekBar = document.getElementById('audioSeekBar');
  const audioVolumeBar = document.getElementById('audioVolumeBar');
  const audioCurrentTime = document.getElementById('audioCurrentTime');
  const audioDuration = document.getElementById('audioDuration');
  const audioStatusMsg = document.getElementById('audioStatusMsg');

  function normalizeText(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function showAudioStatus(msg) {
    if (!audioStatusMsg) return;
    audioStatusMsg.textContent = msg;
    audioStatusMsg.classList.remove('hidden');
  }

  // 1. Controles de audio con assets/audio/tema.mp3
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  function updateAudioButtons() {
    if (!bgMusic || !playAudioBtn || !pauseAudioBtn) return;
    if (!bgMusic.paused) {
      playAudioBtn.classList.add('is-active');
      playAudioBtn.textContent = '🎶 Reproduciendo experiencia';
      pauseAudioBtn.classList.remove('is-active');
    } else {
      playAudioBtn.classList.remove('is-active');
      playAudioBtn.textContent = '🎵 Para mejorar la experiencia, picar aquí';
      pauseAudioBtn.classList.add('is-active');
    }
  }

  if (bgMusic) {
    bgMusic.src = AUDIO_FILE;
    bgMusic.volume = Number(audioVolumeBar ? audioVolumeBar.value : 0.75);
    bgMusic.load();

    bgMusic.addEventListener('error', () => {
      showAudioStatus(`No se pudo cargar "${AUDIO_FILE}". Verifica que exista y tenga formato compatible.`);
    });

    playAudioBtn?.addEventListener('click', () => {
      if (bgMusic.error) {
        showAudioStatus(`Error al reproducir "${AUDIO_FILE}". Revisa el archivo en assets/audio/.`);
        return;
      }
      bgMusic.play()
        .then(() => {
          audioStatusMsg?.classList.add('hidden');
          updateAudioButtons();
        })
        .catch(() => {
          showAudioStatus(`No se pudo iniciar "${AUDIO_FILE}". Verifica su ruta o formato.`);
        });
    });

    pauseAudioBtn?.addEventListener('click', () => {
      bgMusic.pause();
      updateAudioButtons();
    });

    stopAudioBtn?.addEventListener('click', () => {
      bgMusic.pause();
      bgMusic.currentTime = 0;
      if (audioSeekBar) audioSeekBar.value = 0;
      if (audioCurrentTime) audioCurrentTime.textContent = '0:00';
      updateAudioButtons();
    });

    rewindAudioBtn?.addEventListener('click', () => {
      bgMusic.currentTime = Math.max(0, bgMusic.currentTime - 10);
      if (audioCurrentTime) audioCurrentTime.textContent = formatTime(bgMusic.currentTime);
      if (audioSeekBar) audioSeekBar.value = bgMusic.currentTime;
    });

    bgMusic.addEventListener('loadedmetadata', () => {
      if (audioSeekBar) audioSeekBar.max = bgMusic.duration || 100;
      if (audioDuration) audioDuration.textContent = formatTime(bgMusic.duration);
    });

    bgMusic.addEventListener('timeupdate', () => {
      if (audioSeekBar) audioSeekBar.value = bgMusic.currentTime;
      if (audioCurrentTime) audioCurrentTime.textContent = formatTime(bgMusic.currentTime);
    });

    bgMusic.addEventListener('ended', () => {
      bgMusic.currentTime = 0;
      if (audioSeekBar) audioSeekBar.value = 0;
      updateAudioButtons();
    });

    audioSeekBar?.addEventListener('input', () => {
      bgMusic.currentTime = Number(audioSeekBar.value);
      if (audioCurrentTime) audioCurrentTime.textContent = formatTime(bgMusic.currentTime);
    });

    audioVolumeBar?.addEventListener('input', () => {
      bgMusic.volume = Number(audioVolumeBar.value);
    });
  }

  // 2. Cargar noticias en estilo revista alternado
  fetch('data/noticias.json')
    .then((response) => {
      if (!response.ok) {
        throw new Error('No se pudo cargar data/noticias.json');
      }
      return response.json();
    })
    .then((noticias) => {
      noticias.forEach((item) => {
        const article = document.createElement('article');
        article.className = 'news-card';

        const searchable = `${item.id} ${item.titulo} ${item.resumen} ${item.categoria} ${item.tags.join(' ')}`;
        article.setAttribute('data-search', normalizeText(searchable));

        const tagsHTML = item.tags.map((tag) => `<span>#${tag}</span>`).join('');

        article.innerHTML = `
          <div class="news-media-box">
            <img
              class="news-thumb"
              src="${item.imagen}"
              alt="${item.alt}"
              loading="lazy"
            >
            <span class="news-number-ribbon">NOTICIA #${item.id}</span>
          </div>
          <div class="news-body">
            <div class="news-meta">
              <span class="news-category">${item.categoria}</span>
              <time>${item.fecha}</time>
            </div>
            <h4>${item.titulo}</h4>
            <p>${item.resumen}</p>
            <div class="news-tags">${tagsHTML}</div>
          </div>
        `;

        newsFeed.appendChild(article);
      });
    })
    .catch((error) => {
      console.error(error);
    });

  // 3. Filtro de búsqueda en tiempo real
  function filterNews() {
    const query = normalizeText(searchInput.value.trim());
    const cards = document.querySelectorAll('.news-card');
    let visibleCount = 0;

    cards.forEach((card) => {
      const content = normalizeText(`${card.getAttribute('data-search') || ''} ${card.textContent}`);
      if (!query || content.includes(query)) {
        card.classList.remove('hidden');
        visibleCount++;
      } else {
        card.classList.add('hidden');
      }
    });

    if (visibleCount === 0) {
      noResults.classList.remove('hidden');
      searchCounter.textContent = '0 noticias encontradas';
    } else {
      noResults.classList.add('hidden');
      searchCounter.textContent = query
        ? `Mostrando ${visibleCount} noticia(s) para "${searchInput.value.trim()}"`
        : `Mostrando las ${visibleCount} noticias principales`;
    }
  }

  searchInput?.addEventListener('input', filterNews);

  clearSearchBtn?.addEventListener('click', () => {
    searchInput.value = '';
    filterNews();
    searchInput.focus();
  });

  // 4. Animación tipo Discord: cada ave mira hacia donde vuela (izquierda o derecha)
  let overlayTimer = null;

  function createNewsCooSprite(sizePx, direction) {
    const flipTransform = direction === 'right' ? 'transform="translate(140, 0) scale(-1, 1)"' : '';
    return `
      <svg viewBox="0 0 140 100" width="${sizePx}" height="${Math.round(sizePx * 0.72)}" xmlns="http://www.w3.org/2000/svg">
        <g ${flipTransform}>
          <path d="M55 38 C34 10, 12 4, 4 12 C16 26, 30 38, 48 48 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>
          <path d="M40 54 C52 36, 86 38, 102 58 C88 76, 56 78, 40 54 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>
          <polygon points="98,56 126,48 120,64 96,65" fill="#f8fafc" stroke="#0f172a" stroke-width="2.2"/>
          <rect x="56" y="62" width="24" height="18" rx="4" transform="rotate(-12 56 62)" fill="#9a3412" stroke="#270c02" stroke-width="2"/>
          <ellipse cx="86" cy="44" rx="11" ry="7" transform="rotate(-20 86 44)" fill="#e7e5e4" stroke="#1c1917" stroke-width="2"/>
          <circle cx="42" cy="46" r="14" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>
          <path d="M30 46 C16 47, 9 55, 10 66 C18 66, 28 59, 36 53 Z" fill="#facc15" stroke="#0f172a" stroke-width="2"/>
          <path d="M18 53 C12 56, 9 62, 10 67 C15 67, 20 62, 23 57 Z" fill="#1e293b"/>
          <circle cx="37" cy="43" r="2.2" fill="#0f172a"/>
          <path d="M29 34 C31 20, 54 18, 58 32 C50 36, 36 36, 29 34 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
          <path d="M24 35 Q42 32 58 35 L56 40 Q42 37 24 40 Z" fill="#0f172a"/>
          <circle cx="41" cy="36.5" r="4.2" fill="#fbbf24" stroke="#0f172a" stroke-width="1.2"/>
          <path d="M56 54 C72 76, 88 92, 108 100 C90 98, 68 84, 48 64 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>
        </g>
      </svg>
    `;
  }

  if (morganLogoBtn && newsCooOverlay) {
    morganLogoBtn.addEventListener('click', () => {
      newsCooOverlay.innerHTML = '';
      newsCooOverlay.classList.remove('hidden');

      const lanes = [
        { top: '22%', size: 135, dur: '2.6s', delay: '0s', dir: 'left' },
        { top: '36%', size: 170, dur: '2.9s', delay: '0.1s', dir: 'right' },
        { top: '50%', size: 150, dur: '2.5s', delay: '0.2s', dir: 'left' },
        { top: '63%', size: 140, dur: '2.8s', delay: '0.15s', dir: 'right' },
        { top: '29%', size: 125, dur: '2.7s', delay: '0.28s', dir: 'left' }
      ];

      lanes.forEach((bird) => {
        const wrapper = document.createElement('div');
        wrapper.className = `discord-fly-bird dir-${bird.dir}`;
        wrapper.style.top = bird.top;
        wrapper.style.setProperty('--dur', bird.dur);
        wrapper.style.setProperty('--delay', bird.delay);
        wrapper.innerHTML = createNewsCooSprite(bird.size, bird.dir);
        newsCooOverlay.appendChild(wrapper);
      });

      for (let i = 0; i < 8; i++) {
        const paper = document.createElement('div');
        paper.className = 'discord-paper-drop';
        paper.textContent = i % 2 === 0 ? '🗞️' : '🪶';
        paper.style.left = `${18 + i * 9}%`;
        paper.style.top = `${26 + (i % 3) * 8}%`;
        paper.style.setProperty('--dur', `${2.2 + (i % 3) * 0.3}s`);
        paper.style.setProperty('--delay', `${0.35 + i * 0.12}s`);
        newsCooOverlay.appendChild(paper);
      }

      clearTimeout(overlayTimer);
      overlayTimer = setTimeout(() => {
        newsCooOverlay.classList.add('hidden');
        newsCooOverlay.innerHTML = '';
      }, 3400);
    });
  }
});