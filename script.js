document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) window.lucide.createIcons();
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.getElementById('primary-menu');
  if (menuButton && menu) {
    const setMenuOpen = open => {
      menu.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      menuButton.innerHTML = '<i data-lucide="' + (open ? 'x' : 'menu') + '" aria-hidden="true"></i>';
      if (window.lucide) window.lucide.createIcons();
    };
    menuButton.addEventListener('click', event => {
      event.stopPropagation();
      setMenuOpen(!menu.classList.contains('is-open'));
    });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      setMenuOpen(false);
    }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenuOpen(false);
        menuButton.focus();
      }
    });
    document.addEventListener('click', event => {
      if (menu.classList.contains('is-open') && !menu.contains(event.target) && !menuButton.contains(event.target)) setMenuOpen(false);
    });
  }
  const productGrid = document.querySelector('.product-grid');
  if (productGrid) {
    const sourceCards = [...productGrid.querySelectorAll('.product-card')];
    const mobileProducts = document.createElement('div');
    mobileProducts.className = 'mobile-product-carousel';
    mobileProducts.setAttribute('aria-label', 'Categorias de produtos');
    const track = document.createElement('div');
    track.className = 'mobile-product-track';
    const items = sourceCards.map((card, index) => {
      const sourceLink = card.querySelector('.category-link');
      const sourceImage = card.querySelector('img');
      const title = card.querySelector('h3').textContent;
      const description = card.querySelector('.product-copy p').textContent;
      const item = document.createElement('article');
      item.className = 'mobile-product-item';

      const heading = document.createElement('h3');
      heading.className = 'mobile-product-heading';
      const number = document.createElement('span');
      number.className = 'mobile-product-number';
      number.textContent = String(index + 1).padStart(2, '0');
      const name = document.createElement('span');
      name.className = 'mobile-product-name';
      name.textContent = title;
      heading.append(number, name);

      const panel = document.createElement('div');
      panel.className = 'mobile-product-panel';
      const image = sourceImage.cloneNode(true);
      image.removeAttribute('width');
      image.removeAttribute('height');
      const copy = document.createElement('p');
      copy.textContent = description;
      const link = document.createElement('a');
      link.className = 'mobile-product-cta';
      link.href = sourceLink.href;
      link.target = sourceLink.target;
      link.rel = sourceLink.rel;
      link.setAttribute('aria-label', sourceLink.getAttribute('aria-label'));
      link.textContent = 'Consultar pelo WhatsApp';
      panel.append(image, copy, link);
      item.append(heading, panel);
      track.append(item);
      return item;
    });

    const controls = document.createElement('div');
    controls.className = 'mobile-product-controls';
    const count = document.createElement('span');
    count.className = 'mobile-product-count';
    count.setAttribute('aria-live', 'polite');
    const buttons = document.createElement('div');
    buttons.className = 'mobile-product-buttons';
    const previous = document.createElement('button');
    previous.type = 'button';
    previous.setAttribute('aria-label', 'Categoria anterior');
    previous.textContent = '←';
    const next = document.createElement('button');
    next.type = 'button';
    next.setAttribute('aria-label', 'Próxima categoria');
    next.textContent = '→';
    buttons.append(previous, next);
    controls.append(count, buttons);
    mobileProducts.append(track, controls);
    productGrid.after(mobileProducts);

    let activeIndex = 0;
    let settleTimer;
    let programmaticScroll = false;
    const activate = (index, scroll = true) => {
      activeIndex = Math.max(0, Math.min(index, items.length - 1));
      clearTimeout(settleTimer);
      if (scroll) {
        programmaticScroll = true;
        settleTimer = setTimeout(() => { programmaticScroll = false; }, 500);
      }
      count.textContent = `${activeIndex + 1} de ${items.length} categorias`;
      previous.disabled = activeIndex === 0;
      next.disabled = activeIndex === items.length - 1;
      if (scroll) track.scrollTo({ left: items[activeIndex].offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    };
    previous.addEventListener('click', () => activate(activeIndex - 1));
    next.addEventListener('click', () => activate(activeIndex + 1));
    let scrollTimer;
    track.addEventListener('scroll', () => {
      if (programmaticScroll) return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const nearest = items.reduce((best, item, index) => Math.abs(item.offsetLeft - track.scrollLeft) < Math.abs(items[best].offsetLeft - track.scrollLeft) ? index : best, 0);
        if (nearest !== activeIndex) activate(nearest, false);
      }, 100);
    }, { passive: true });
    activate(0, false);
  }
  const sundayDates = document.querySelectorAll('.calendar-days time[datetime]');
  if (sundayDates.length) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
    sundayDates.forEach(day => {
      const [year, month, date] = day.getAttribute('datetime').split('-').map(Number);
      const sunday = new Date(year, month - 1, date);
      const isPast = sunday < today;
      day.classList.toggle('is-past', isPast);
      day.setAttribute('aria-label', `${dateFormatter.format(sunday)}${isPast ? ', data passada' : ''}`);
    });
  }
  const player = document.querySelector('.phone-video');
  if (player) {
    const video = player.querySelector('video');
    const centerPlay = player.querySelector('.video-center-play');
    const playButton = player.querySelector('.video-play');
    const muteButton = player.querySelector('.video-mute');
    const fullscreenButton = player.querySelector('.video-fullscreen');
    const progress = player.querySelector('.video-progress');
    const currentTime = player.querySelector('.video-current');
    const duration = player.querySelector('.video-duration');
    const formatTime = seconds => {
      if (!Number.isFinite(seconds)) return '0:00';
      const total = Math.floor(seconds);
      return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
    };
    const updateProgress = () => {
      const length = Number.isFinite(video.duration) ? video.duration : 0;
      progress.max = length || 100;
      progress.value = video.currentTime || 0;
      progress.style.setProperty('--progress', `${length ? video.currentTime / length * 100 : 0}%`);
      progress.setAttribute('aria-valuetext', `${formatTime(video.currentTime)} de ${formatTime(length)}`);
      currentTime.textContent = formatTime(video.currentTime);
      duration.textContent = formatTime(length);
      player.classList.toggle('is-at-start', video.paused && video.currentTime < 0.1);
    };
    const updateState = () => {
      const playing = !video.paused && !video.ended;
      player.classList.toggle('is-playing', playing);
      player.classList.toggle('is-at-start', video.paused && video.currentTime < 0.1);
      player.classList.toggle('is-muted', video.muted);
      playButton.setAttribute('aria-label', playing ? 'Pausar vídeo' : 'Reproduzir vídeo');
      muteButton.setAttribute('aria-label', video.muted ? 'Ativar som do vídeo' : 'Silenciar vídeo');
      fullscreenButton.setAttribute('aria-label', document.fullscreenElement === player ? 'Sair da tela cheia' : 'Abrir vídeo em tela cheia');
    };
    const togglePlay = () => {
      if (video.paused || video.ended) {
        if (video.ended) video.currentTime = 0;
        video.play().catch(() => {});
      } else video.pause();
    };
    video.controls = false;
    player.classList.add('is-enhanced');
    if (!player.requestFullscreen && !video.webkitEnterFullscreen) fullscreenButton.hidden = true;
    centerPlay.addEventListener('click', togglePlay);
    playButton.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay);
    muteButton.addEventListener('click', () => { video.muted = !video.muted; updateState(); });
    fullscreenButton.addEventListener('click', () => {
      if (document.fullscreenElement === player) document.exitFullscreen();
      else if (player.requestFullscreen) player.requestFullscreen().catch(() => { if (video.webkitEnterFullscreen) video.webkitEnterFullscreen(); });
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    });
    progress.addEventListener('input', () => {
      if (Number.isFinite(video.duration)) video.currentTime = Number(progress.value);
      updateProgress();
    });
    ['loadedmetadata', 'durationchange', 'timeupdate', 'seeked'].forEach(event => video.addEventListener(event, updateProgress));
    ['play', 'pause', 'ended', 'volumechange'].forEach(event => video.addEventListener(event, updateState));
    video.addEventListener('error', () => { player.classList.remove('is-enhanced'); video.controls = true; });
    document.addEventListener('fullscreenchange', () => { player.classList.toggle('is-fullscreen', document.fullscreenElement === player); updateState(); });
    updateProgress();
    updateState();
  }
  const backTop = document.querySelector('.back-top');
  if (backTop) {
    const toggle = () => backTop.classList.toggle('is-visible', window.scrollY > 550);
    toggle();
    window.addEventListener('scroll', toggle, { passive: true });
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    reveals.forEach(element => observer.observe(element));
  } else reveals.forEach(element => element.classList.add('is-visible'));
});
