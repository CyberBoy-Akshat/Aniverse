const API_URL = 'https://graphql.anilist.co';

// --- State Management ---
const state = {
  currentGenre: '',
  currentSort: 'TRENDING_DESC',
  trendingPage: 1,
  watchlist: JSON.parse(localStorage.getItem('aniverse_watchlist') || '[]'),
  currentAnime: null,
  compareSlots: [null, null],
  compareMode: false
};

// --- Expose functions to global scope ---
window.searchAnime = searchAnime;
window.showAnimeDetail = showAnimeDetail;
window.closeModal = closeModal;
window.scrollToSection = scrollToSection;
window.toggleTheme = toggleTheme;
window.toggleAdvancedFilters = toggleAdvancedFilters;
window.applyAdvancedFilters = applyAdvancedFilters;
window.clearAdvancedFilters = clearAdvancedFilters;
window.applySort = applySort;
window.loadMore = loadMore;
window.filterWatchlist = filterWatchlist;
window.fetchRandomAnime = fetchRandomAnime;
window.toggleWatchlist = toggleWatchlist;
window.shareAnime = shareAnime;
window.showRecommendation = showRecommendation;
window.openWatchlistAnime = openWatchlistAnime;
window.toggleMobileMenu = toggleMobileMenu;
window.closeMobileMenu = closeMobileMenu;
window.nextQuote = nextQuote;
window.loadSpotlight = loadSpotlight;
window.toggleCompare = toggleCompare;
window.closeCompare = closeCompare;
window.openShortcuts = openShortcuts;
window.closeShortcuts = closeShortcuts;
window.addToCompare = addToCompare;
window.switchTab = switchTab;
window.updateWatchlistStatus = updateWatchlistStatus;

// --- Custom Cursor (Desktop only) ---
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;

const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
if (!isTouchDevice && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';
  });

  function animateCursorRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top = ringY + 'px';
    requestAnimationFrame(animateCursorRing);
  }
  animateCursorRing();

  document.addEventListener('mouseover', (e) => {
    if (e.target.closest('a, button, .anime-card, .genre-chip, .list-tab, .character-card, .recommendation-card, .spotlight-card, select, input')) {
      cursorRing.classList.add('hover');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest('a, button, .anime-card, .genre-chip, .list-tab, .character-card, .recommendation-card, .spotlight-card, select, input')) {
      cursorRing.classList.remove('hover');
    }
  });
}

// --- Scroll Progress ---
const scrollProgress = document.getElementById('scrollProgress');
const scrollTopBtn = document.getElementById('scrollTop');
const progressRingFill = document.getElementById('progressRingFill');

window.addEventListener('scroll', () => {
  const scrollTop = window.pageYOffset;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  
  scrollProgress.style.width = scrollPercent + '%';
  
  if (scrollTop > 400) scrollTopBtn.classList.add('visible');
  else scrollTopBtn.classList.remove('visible');
  
  const circumference = 2 * Math.PI * 16;
  const offset = circumference - (scrollPercent / 100) * circumference;
  progressRingFill.style.strokeDashoffset = offset;
});

// --- Particles ---
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  
  const colors = ['var(--primary)', 'var(--accent)', 'var(--secondary)'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 6 + 2;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.left = Math.random() * 100 + '%';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = (Math.random() * 10 + 10) + 's';
    p.style.animationDelay = Math.random() * 10 + 's';
    container.appendChild(p);
  }
}

// --- Typing Effect ---
function typeWriter() {
  const el = document.getElementById('typingText');
  if (!el) return;
  
  const phrases = [
    'Track your favorites, discover hidden gems.',
    'Find exactly where to watch your next binge.',
    'Your personal anime universe, beautifully crafted.',
    'Explore thousands of anime, manga & more.'
  ];
  
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function type() {
    const current = phrases[phraseIndex];
    
    if (isDeleting) {
      el.textContent = current.substring(0, charIndex - 1);
      charIndex--;
    } else {
      el.textContent = current.substring(0, charIndex + 1);
      charIndex++;
    }

    let delay = isDeleting ? 30 : 60;

    if (!isDeleting && charIndex === current.length) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 500;
    }

    setTimeout(type, delay);
  }
  type();
}

// --- Animated Counters ---
function animateCounter(el) {
  const target = parseInt(el.dataset.count);
  const duration = 2000;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(target * eased);
    el.textContent = current.toLocaleString() + '+';
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// --- Reveal on Scroll ---
function setupRevealObserver() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        if (entry.target.classList.contains('hero-stat-value')) {
          animateCounter(entry.target);
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal-up').forEach(el => observer.observe(el));
}

// --- Theme Toggle with Ripple ---
function toggleTheme() {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme');
  const newTheme = current === 'dark' ? 'light' : 'dark';

  const ripple = document.createElement('div');
  ripple.className = 'theme-ripple';
  const btn = document.getElementById('themeBtn');
  const rect = btn.getBoundingClientRect();
  const size = Math.max(window.innerWidth, window.innerHeight);
  
  ripple.style.width = size + 'px';
  ripple.style.height = size + 'px';
  ripple.style.left = (rect.left + rect.width / 2 - size / 2) + 'px';
  ripple.style.top = (rect.top + rect.height / 2 - size / 2) + 'px';
  ripple.style.background = newTheme === 'dark' ? '#09090b' : '#ffffff';
  
  document.body.appendChild(ripple);
  setTimeout(() => ripple.remove(), 800);
  
  setTimeout(() => {
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('aniverse_theme', newTheme);
    document.getElementById('themeIcon').className = newTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
  }, 200);
}

// --- Rating Color Logic ---
function getRatingClass(score) {
  if (!score || isNaN(score)) return 'rating-default';
  if (score >= 9.0) return 'rating-neongreen';
  if (score >= 8.5) return 'rating-lightgreen';
  if (score >= 6.5) return 'rating-yellow';
  if (score >= 5.0) return 'rating-orange';
  return 'rating-red';
}

// --- Toast Notification ---
function showToast(message, icon = 'fa-check-circle') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fas ${icon}"></i> <span>${message}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s reverse';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// --- Confetti ---
function launchConfetti(x, y) {
  const colors = ['#8b5cf6', '#ec4899', '#3b82f6', '#22c55e', '#fbbf24'];
  for (let i = 0; i < 30; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = x + 'px';
    confetti.style.top = y + 'px';
    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.transform = `translate(${(Math.random() - 0.5) * 400}px, 0)`;
    confetti.style.animationDuration = (Math.random() * 1 + 1.5) + 's';
    
    const size = Math.random() * 8 + 4;
    confetti.style.width = size + 'px';
    confetti.style.height = size + 'px';
    if (Math.random() > 0.5) confetti.style.borderRadius = '0';
    
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 2500);
  }
}

// --- Ripple Effect ---
function createRipple(e, el) {
  const rect = el.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const size = Math.max(rect.width, rect.height);
  
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
  ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
  
  el.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
}

// --- Magnetic Effect ---
function setupMagneticButtons() {
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });
    
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

// --- 3D Tilt Effect ---
function setupTiltCards() {
  document.querySelectorAll('.anime-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / 20;
      const rotateY = (centerX - x) / 20;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// --- API Fetch Helper ---
async function fetchAniList(query, variables = {}) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ query, variables })
    });
    return await response.json();
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
}

// --- FULL Media Fields (simplified for reliability) ---
const FULL_MEDIA_FIELDS = `
  id 
  title { romaji english } 
  coverImage { large extraLarge } 
  averageScore 
  episodes 
  status 
  description(asHtml: false) 
  genres 
  siteUrl 
  format 
  seasonYear 
  trailer { id site } 
  characters(perPage: 8, sort: ROLE) { 
    edges { 
      role 
      node { id name { full } image { medium } } 
    } 
  } 
  recommendations(perPage: 8) { 
    nodes { 
      mediaRecommendation { 
        id 
        title { romaji english } 
        coverImage { large } 
        averageScore 
      } 
    } 
  }
`;

// --- Build Query ---
function buildQuery(sort, genre, page = 1, perPage = 12, type = 'ANIME', year = null, format = null, status = null, minScore = null, season = null) {
  let mediaQuery = `sort: ${sort}, type: ${type}`;
  if (genre) mediaQuery += `, genre_in: ["${genre}"]`;
  if (year) mediaQuery += `, seasonYear: ${year}`;
  if (format) mediaQuery += `, format: ${format}`;
  if (status) mediaQuery += `, status: ${status}`;
  if (minScore) mediaQuery += `, averageScore_greater: ${minScore}`;
  if (season) mediaQuery += `, season: ${season}`;
  
  return `query { Page(page: ${page}, perPage: ${perPage}) { media(${mediaQuery}) { ${FULL_MEDIA_FIELDS} } } }`;
}

// --- Load Data ---
async function loadData(query, containerId, append = false) {
  const container = document.getElementById(containerId);
  if (!container) return;

  try {
    const data = await fetchAniList(query);
    if (data.errors) throw new Error(data.errors[0].message);
    if (!data.data || !data.data.Page || !data.data.Page.media) throw new Error('Invalid response');
    displayAnime(data.data.Page.media, containerId, append);
  } catch (error) {
    console.error('Error loading data:', error);
    if (!append) {
      container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>Failed to load. ${error.message || 'Check connection.'}</p></div>`;
    }
  }
}

// --- Display Anime ---
function displayAnime(animeList, containerId, append = false) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!append) container.innerHTML = '';

  if (!animeList || animeList.length === 0) {
    if (!append) {
      container.innerHTML = `<div class="empty-state"><i class="fas fa-search"></i><p>No results found.</p></div>`;
    }
    return;
  }

  animeList.forEach((anime, i) => {
    const card = createAnimeCard(anime);
    card.style.animationDelay = (i * 0.05) + 's';
    container.appendChild(card);
  });
  
  setupTiltCards();
}

// --- Create Anime Card ---
function createAnimeCard(anime) {
  const card = document.createElement('div');
  card.className = 'anime-card';
  
  card.onclick = (e) => {
    if (e.target.closest('.watchlist-btn')) return;
    if (state.compareMode) {
      addToCompare(anime);
      return;
    }
    showAnimeDetail(anime);
  };
  
  card.addEventListener('click', (e) => createRipple(e, card));

  const title = anime.title.english || anime.title.romaji;
  const image = anime.coverImage.extraLarge || anime.coverImage.large;
  const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : 'N/A';
  const ratingClass = anime.averageScore ? getRatingClass(anime.averageScore / 10) : 'rating-default';
  const isInWatchlist = state.watchlist.some(item => item.id === anime.id);

  card.innerHTML = `
    <button class="watchlist-btn ${isInWatchlist ? 'active' : ''}" data-id="${anime.id}" 
      onclick="event.stopPropagation(); toggleWatchlist(${anime.id}, '${title.replace(/'/g, "\\'")}', '${image}', ${anime.averageScore || 'null'}, ${anime.episodes || 'null'}, '${(anime.genres || []).join(',')}', event)" 
      title="Add to watchlist">
      <i class="fas fa-heart"></i>
    </button>
    <div class="anime-card-img-wrap">
      <img src="${image}" alt="${title}" loading="lazy">
    </div>
    <div class="anime-card-info">
      <h3>${title}</h3>
      <div class="anime-meta">
        <span class="${ratingClass}"><i class="fas fa-star"></i> ${score}</span>
        <span><i class="fas fa-tv"></i> ${anime.episodes || '?'} eps</span>
      </div>
    </div>
  `;
  
  return card;
}

// --- Fetch Sections ---
async function fetchTrendingAnime(page = 1, append = false) {
  const query = buildQuery(state.currentSort, state.currentGenre, page, 12);
  state.trendingPage = page;
  await loadData(query, 'trendingGrid', append);
}

async function fetchSeasonalAnime() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  let season;
  
  if (month >= 1 && month <= 3) season = 'WINTER';
  else if (month >= 4 && month <= 6) season = 'SPRING';
  else if (month >= 7 && month <= 9) season = 'SUMMER';
  else season = 'FALL';
  
  const query = buildQuery('POPULARITY_DESC', '', 1, 12, 'ANIME', year, null, null, null, season);
  await loadData(query, 'seasonalGrid');
}

async function fetchTopRatedAnime() {
  await loadData(buildQuery('SCORE_DESC', '', 1, 12), 'topRatedGrid');
}

async function fetchManga() {
  await loadData(buildQuery('POPULARITY_DESC', '', 1, 12, 'MANGA'), 'mangaGrid');
}

// --- Search ---
async function searchAnime() {
  const queryText = document.getElementById('searchInput').value.trim();
  if (!queryText) return;

  const query = `query ($search: String) { Page(perPage: 24) { media(search: $search, type: ANIME, sort: POPULARITY_DESC) { ${FULL_MEDIA_FIELDS} } } }`;

  try {
    const data = await fetchAniList(query, { search: queryText });
    if (data.errors) throw new Error(data.errors[0].message);
    
    const trendingTitle = document.querySelector('#trending .section-title span');
    if (trendingTitle) trendingTitle.textContent = `Results for "${queryText}"`;
    
    displayAnime(data.data.Page.media, 'trendingGrid');
    document.getElementById('trending').scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    showToast('Search failed', 'fa-exclamation-circle');
  }
}

function loadMore(section) {
  if (section === 'trending') fetchTrendingAnime(state.trendingPage + 1, true);
}

function applySort() {
  state.currentSort = document.getElementById('sortSelect').value;
  fetchTrendingAnime(1);
}

document.querySelectorAll('.genre-chip').forEach(chip => {
  chip.addEventListener('click', (e) => {
    createRipple(e, chip);
    document.querySelectorAll('.genre-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    state.currentGenre = chip.dataset.genre;
    fetchTrendingAnime(1);
  });
});

// --- Advanced Filters ---
function toggleAdvancedFilters() {
  document.getElementById('advancedFilters').classList.toggle('open');
}

function applyAdvancedFilters() {
  const format = document.getElementById('filterFormat').value;
  const status = document.getElementById('filterStatus').value;
  const year = document.getElementById('filterYear').value;
  const minScore = document.getElementById('filterMinScore').value;

  const query = buildQuery(state.currentSort, state.currentGenre, 1, 24, 'ANIME', year || null, format || null, status || null, minScore || null);
  loadData(query, 'trendingGrid');
  document.getElementById('trending').scrollIntoView({ behavior: 'smooth' });
  toggleAdvancedFilters();
  showToast('Filters applied', 'fa-filter');
}

function clearAdvancedFilters() {
  document.getElementById('filterFormat').value = '';
  document.getElementById('filterStatus').value = '';
  document.getElementById('filterYear').value = '';
  document.getElementById('filterMinScore').value = '';
  fetchTrendingAnime(1);
  showToast('Filters cleared', 'fa-eraser');
}

// --- Watchlist Management ---
function toggleWatchlist(id, title, image, score, episodes, genres, event) {
  const index = state.watchlist.findIndex(item => item.id === id);
  
  if (index >= 0) {
    state.watchlist.splice(index, 1);
    showToast('Removed from watchlist', 'fa-heart-broken');
  } else {
    state.watchlist.push({
      id,
      title,
      image,
      score,
      episodes,
      genres: genres.split(',').filter(g => g),
      status: 'plan',
      addedAt: Date.now()
    });
    showToast('Added to watchlist!', 'fa-heart');
    if (event) launchConfetti(event.clientX, event.clientY);
  }

  localStorage.setItem('aniverse_watchlist', JSON.stringify(state.watchlist));
  renderWatchlist();
  updateStats();

  const isInWatchlist = index < 0;
  document.querySelectorAll(`.watchlist-btn[data-id="${id}"]`).forEach(btn => {
    if (isInWatchlist) btn.classList.add('active');
    else btn.classList.remove('active');
  });
}

// --- FIXED: Open Watchlist Anime with fallback query ---
async function openWatchlistAnime(id) {
  showToast('Loading details...', 'fa-spinner fa-spin');
  
  // Try full query first
  let query = `query { Media(id: ${id}, type: ANIME) { ${FULL_MEDIA_FIELDS} } }`;
  
  try {
    let data = await fetchAniList(query);
    
    // If the full query fails (some anime have issues with certain fields), use a simpler one
    if (data.errors && data.errors.length > 0) {
      console.warn('Full query failed, trying simplified query:', data.errors[0].message);
      query = `query {
        Media(id: ${id}, type: ANIME) {
          id
          title { romaji english }
          coverImage { large extraLarge }
          averageScore
          episodes
          status
          description(asHtml: false)
          genres
          siteUrl
          format
          seasonYear
        }
      }`;
      data = await fetchAniList(query);
    }
    
    if (data.errors && data.errors.length > 0) {
      console.error('AniList errors:', data.errors);
      showToast('Anime not found on AniList', 'fa-exclamation-circle');
      return;
    }
    
    if (data.data && data.data.Media) {
      // Ensure optional fields exist to prevent errors in showAnimeDetail
      const anime = data.data.Media;
      if (!anime.characters) anime.characters = { edges: [] };
      if (!anime.recommendations) anime.recommendations = { nodes: [] };
      if (!anime.trailer) anime.trailer = null;
      showAnimeDetail(anime);
    } else {
      showToast('Anime not found', 'fa-exclamation-circle');
    }
  } catch (e) {
    console.error('Watchlist load error:', e);
    showToast('Failed to load details. Check your connection.', 'fa-exclamation-circle');
  }
}

function renderWatchlist(filter = 'all') {
  const grid = document.getElementById('myListGrid');
  const filtered = filter === 'all' ? state.watchlist : state.watchlist.filter(item => item.status === filter);

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state"><i class="fas fa-heart-broken"></i><p>${filter === 'all' ? 'Your watchlist is empty. Click the ❤️ on any anime to add it!' : 'No anime in this category.'}</p></div>`;
    return;
  }

  grid.innerHTML = '';
  filtered.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'anime-card';
    card.style.animationDelay = (i * 0.05) + 's';
    
    card.innerHTML = `
      <button class="watchlist-remove-btn" 
        onclick="event.stopPropagation(); toggleWatchlist(${item.id}, '${item.title.replace(/'/g, "\\'")}', '${item.image}', ${item.score || 'null'}, ${item.episodes || 'null'}, '${(item.genres || []).join(',')}', event)" 
        title="Remove from list">
        <i class="fas fa-trash"></i>
      </button>
      <div class="watchlist-card-inner" onclick="event.stopPropagation(); openWatchlistAnime(${item.id})">
        <div class="anime-card-img-wrap">
          <img src="${item.image}" alt="${item.title}" loading="lazy">
        </div>
        <div class="anime-card-info">
          <h3>${item.title}</h3>
          <div class="anime-meta">
            <span class="${item.score ? getRatingClass(item.score / 10) : 'rating-default'}">${item.score ? (item.score / 10).toFixed(1) : 'N/A'}</span>
            <select onchange="event.stopPropagation(); updateWatchlistStatus(${item.id}, this.value)" 
              style="background: var(--bg-dark); color: var(--text-main); border: 1px solid var(--border); border-radius: 6px; padding: 4px; font-size: 0.75rem;">
              <option value="plan" ${item.status === 'plan' ? 'selected' : ''}>Plan</option>
              <option value="watching" ${item.status === 'watching' ? 'selected' : ''}>Watching</option>
              <option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Done</option>
            </select>
          </div>
        </div>
      </div>
    `;
    
    grid.appendChild(card);
  });
  
  setupTiltCards();
}

function updateWatchlistStatus(id, status) {
  const item = state.watchlist.find(i => i.id === id);
  if (item) {
    item.status = status;
    localStorage.setItem('aniverse_watchlist', JSON.stringify(state.watchlist));
    updateStats();
    showToast('Status updated', 'fa-check');
  }
}

function filterWatchlist(status) {
  document.querySelectorAll('.list-tab').forEach(t => t.classList.remove('active'));
  event.target.classList.add('active');
  renderWatchlist(status);
}

// --- Statistics ---
function updateStats() {
  const total = state.watchlist.length;
  const watching = state.watchlist.filter(i => i.status === 'watching').length;
  const completed = state.watchlist.filter(i => i.status === 'completed').length;
  const maxStat = Math.max(total, 1);

  animateStatValue('statTotal', total);
  animateStatValue('statWatching', watching);
  animateStatValue('statCompleted', completed);

  setTimeout(() => {
    document.querySelectorAll('.stat-bar-fill').forEach(bar => bar.style.width = '0%');
    const bars = document.querySelectorAll('.stat-bar-fill');
    if (bars[0]) bars[0].style.width = (total / Math.max(total, 10) * 100) + '%';
    if (bars[1]) bars[1].style.width = (watching / maxStat * 100) + '%';
    if (bars[2]) bars[2].style.width = (completed / maxStat * 100) + '%';
  }, 100);

  const totalEps = state.watchlist.reduce((sum, item) => {
    const eps = parseInt(item.episodes);
    return sum + (isNaN(eps) ? 0 : eps);
  }, 0);
  
  const totalMinutes = totalEps * 24;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  document.getElementById('statHours').textContent = `${hours}h ${mins}m`;

  const hoursBar = document.querySelector('.stat-bar-fill.hours');
  if (hoursBar) hoursBar.style.width = Math.min(hours / 100 * 100, 100) + '%';

  const genreCount = {};
  state.watchlist.forEach(item => {
    (item.genres || []).forEach(g => {
      if (g) genreCount[g] = (genreCount[g] || 0) + 1;
    });
  });

  const topGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const genresEl = document.getElementById('statGenres');
  genresEl.innerHTML = topGenres.length > 0
    ? topGenres.map(([g, c]) => `<span class="stat-genre-tag">${g} <strong>(${c})</strong></span>`).join('')
    : '<span class="stat-genre-tag">No data yet</span>';
}

function animateStatValue(id, target) {
  const el = document.getElementById(id);
  if (!el) return;

  const current = parseInt(el.textContent) || 0;
  const duration = 800;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(current + (target - current) * eased);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// --- Random Anime ---
async function fetchRandomAnime() {
  showToast('Rolling the dice...', 'fa-dice');
  const randomPage = Math.floor(Math.random() * 50) + 1;
  const query = `query { Page(page: ${randomPage}, perPage: 1) { media(type: ANIME, sort: POPULARITY_DESC, averageScore_greater: 70) { ${FULL_MEDIA_FIELDS} } } }`;

  try {
    const data = await fetchAniList(query);
    if (data.errors) throw new Error(data.errors[0].message);
    
    const anime = data.data.Page.media[0];
    if (anime) {
      setTimeout(() => {
        showAnimeDetail(anime);
        launchConfetti(window.innerWidth / 2, window.innerHeight / 2);
      }, 300);
    } else {
      showToast('No anime found, try again!', 'fa-dice');
    }
  } catch (error) {
    showToast('Failed to fetch random anime', 'fa-exclamation-circle');
  }
}

// --- Fetch full anime details by ID ---
async function fetchFullAnimeById(id) {
  const query = `query { Media(id: ${id}, type: ANIME) { ${FULL_MEDIA_FIELDS} } }`;
  const data = await fetchAniList(query);
  if (data.errors) throw new Error(data.errors[0].message);
  return data.data.Media;
}

// --- Show Anime Detail ---
async function showAnimeDetail(anime) {
  state.currentAnime = anime;
  const modalBody = document.getElementById('modalBody');
  
  const title = anime.title.english || anime.title.romaji;
  const image = anime.coverImage.extraLarge || anime.coverImage.large;
  const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : 'N/A';
  const ratingClass = anime.averageScore ? getRatingClass(anime.averageScore / 10) : 'rating-default';
  const scorePercent = anime.averageScore || 0;

  let desc = anime.description || 'No description available.';
  desc = desc.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/—/g, '—');

  const genresHtml = anime.genres ? anime.genres.map(g => `<span class="genre-tag">${g}</span>`).join('') : '';
  const isInWatchlist = state.watchlist.some(item => item.id === anime.id);

  let trailerHtml = '';
  if (anime.trailer && anime.trailer.id && anime.trailer.site === 'youtube') {
    trailerHtml = `<div class="trailer-container"><iframe src="https://www.youtube.com/embed/${anime.trailer.id}" allowfullscreen></iframe></div>`;
  }

  // Build characters HTML
  let charactersHtml = '';
  const hasCharacters = anime.characters && anime.characters.edges && anime.characters.edges.length > 0;
  if (hasCharacters) {
    charactersHtml = `<div class="characters-grid">${anime.characters.edges.map(edge => `
      <div class="character-card">
        <img src="${edge.node.image.medium}" alt="${edge.node.name.full}">
        <div class="char-info">
          <div class="char-name">${edge.node.name.full}</div>
          <div class="char-role">${edge.role}</div>
        </div>
      </div>
    `).join('')}</div>`;
  } else {
    charactersHtml = `<p style="color:var(--text-muted)">No characters data available.</p>`;
  }

  // Build recommendations HTML
  let recsHtml = '';
  const hasRecs = anime.recommendations && anime.recommendations.nodes && anime.recommendations.nodes.length > 0;
  if (hasRecs) {
    const recs = anime.recommendations.nodes.map(n => n.mediaRecommendation).filter(Boolean);
    if (recs.length > 0) {
      recsHtml = `<div class="recommendations-grid">${recs.map(r => `
        <div class="recommendation-card" onclick="showRecommendation(${r.id})">
          <img src="${r.coverImage.large}" alt="${r.title.romaji}">
          <div class="rec-title">${r.title.english || r.title.romaji}</div>
        </div>
      `).join('')}</div>`;
    } else {
      recsHtml = `<p style="color:var(--text-muted)">No recommendations available.</p>`;
    }
  } else {
    recsHtml = `<p style="color:var(--text-muted)">No recommendations available.</p>`;
  }

  modalBody.innerHTML = `
    <div class="modal-anime-detail">
      <div class="modal-anime-image"><img src="${image}" alt="${title}"></div>
      <div class="modal-anime-info">
        <h2>${title}</h2>
        <div class="score-bar">
          <span class="score-value ${ratingClass}">${score} / 10</span>
          <div class="score-bar-track">
            <div class="score-bar-fill" data-score="${scorePercent}"></div>
          </div>
        </div>
        <p><strong>Episodes:</strong> ${anime.episodes || 'Unknown'}</p>
        <p><strong>Status:</strong> ${anime.status || 'Unknown'}</p>
        ${anime.format ? `<p><strong>Format:</strong> ${anime.format}</p>` : ''}
        ${anime.seasonYear ? `<p><strong>Year:</strong> ${anime.seasonYear}</p>` : ''}
        <div class="genres">${genresHtml}</div>
        <div class="modal-actions">
          <button class="modal-action-btn watchlist magnetic" 
            onclick="toggleWatchlist(${anime.id}, '${title.replace(/'/g, "\\'")}', '${image}', ${anime.averageScore || 'null'}, ${anime.episodes || 'null'}, '${(anime.genres || []).join(',')}', event)">
            <i class="fas ${isInWatchlist ? 'fa-heart-broken' : 'fa-heart'}"></i> ${isInWatchlist ? 'Remove from List' : 'Add to List'}
          </button>
          <button class="modal-action-btn share magnetic" onclick="shareAnime()"><i class="fas fa-share-alt"></i> Share</button>
          ${anime.siteUrl ? `<a href="${anime.siteUrl}" target="_blank" class="modal-action-btn anilist magnetic"><i class="fas fa-external-link-alt"></i> AniList</a>` : ''}
        </div>
        <div class="modal-tabs">
          <button class="modal-tab active" onclick="switchTab(event, 'tab-info')">Info</button>
          <button class="modal-tab" onclick="switchTab(event, 'tab-characters')">Characters</button>
          <button class="modal-tab" onclick="switchTab(event, 'tab-recs')">Recommendations</button>
        </div>
        <div id="tab-info" class="tab-content active">
          ${trailerHtml}
          <p style="margin-top: 15px;"><strong>Synopsis:</strong></p>
          <p style="white-space: pre-line;">${desc}</p>
        </div>
        <div id="tab-characters" class="tab-content">
          <div class="characters-section">
            <h3><i class="fas fa-users"></i> Characters</h3>
            ${charactersHtml}
          </div>
        </div>
        <div id="tab-recs" class="tab-content">
          <div class="recommendations-section">
            <h3><i class="fas fa-lightbulb"></i> You Might Also Like</h3>
            ${recsHtml}
          </div>
        </div>
      </div>
    </div>
  `;

  const modal = document.getElementById('animeModal');
  modal.classList.add('open');

  setTimeout(() => {
    const fill = modalBody.querySelector('.score-bar-fill');
    if (fill) fill.style.width = fill.dataset.score + '%';
  }, 300);
}

function switchTab(e, tabId) {
  document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  e.target.classList.add('active');
  document.getElementById(tabId).classList.add('active');
}

async function showRecommendation(id) {
  showToast('Loading...', 'fa-spinner fa-spin');
  try {
    const anime = await fetchFullAnimeById(id);
    if (anime) showAnimeDetail(anime);
  } catch (error) {
    showToast('Failed to load recommendation', 'fa-exclamation-circle');
  }
}

function shareAnime() {
  if (!state.currentAnime) return;
  const title = state.currentAnime.title.english || state.currentAnime.title.romaji;
  const url = state.currentAnime.siteUrl || window.location.href;
  const text = `Check out ${title} on Aniverse!`;

  if (navigator.share) {
    navigator.share({ title, text, url }).catch(() => {});
  } else {
    navigator.clipboard.writeText(`${text} ${url}`);
    showToast('Link copied!', 'fa-copy');
  }
}

function closeModal() {
  document.getElementById('animeModal').classList.remove('open');
  state.currentAnime = null;
}

// --- Mobile Menu ---
function toggleMobileMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

function closeMobileMenu() {
  document.getElementById('mobileMenu').classList.remove('open');
}

// --- Daily Quote ---
const animeQuotes = [
  { text: "Whatever you lose, you'll find it again. But what you throw away you'll never get back.", author: "Higurashi no Naku Koro ni" },
  { text: "We can't rewrite the past, but we can change the future.", author: "Steins;Gate" },
  { text: "A place where someone still thinks of you is a place you can call home.", author: "Naruto" },
  { text: "When you feel sad, look up at the sky. It's so vast and wide, yet your heart may be just as big.", author: "Cowboy Bebop" },
  { text: "The world is not beautiful, and that is why it is.", author: "Kino's Journey" },
  { text: "Hard times are coming, but we'll get through them together.", author: "My Hero Academia" },
  { text: "Fear is not evil. It lets you know what you truly value.", author: "Fairy Tail" },
  { text: "Life is not a game of luck. If you wanna win, work hard.", author: "Slam Dunk" },
  { text: "People with talent that they're satisfied with are boring.", author: "Haikyuu!!" },
  { text: "The only ones who should kill are those prepared to be killed.", author: "Code Geass" }
];

function nextQuote() {
  const q = animeQuotes[Math.floor(Math.random() * animeQuotes.length)];
  const textEl = document.getElementById('quoteText');
  const authorEl = document.getElementById('quoteAuthor');

  if (textEl && authorEl) {
    textEl.style.opacity = '0';
    authorEl.style.opacity = '0';
    setTimeout(() => {
      textEl.textContent = `"${q.text}"`;
      authorEl.textContent = `— ${q.author}`;
      textEl.style.opacity = '1';
      authorEl.style.opacity = '1';
    }, 300);
  }
}

// --- Character Spotlight ---
async function loadSpotlight() {
  const carousel = document.getElementById('spotlightCarousel');
  if (!carousel) return;

  carousel.innerHTML = '<div class="skeleton-card" style="height:200px"></div>';

  const randomPage = Math.floor(Math.random() * 20) + 1;
  const query = `query { Page(page: ${randomPage}, perPage: 6) { media(type: ANIME, sort: POPULARITY_DESC, averageScore_greater: 75) { id title { romaji english } characters(perPage: 2) { edges { role node { id name { full } image { medium } } } } } } }`;

  try {
    const data = await fetchAniList(query);
    if (data.errors) throw new Error(data.errors[0].message);

    const characters = [];
    data.data.Page.media.forEach(anime => {
      if (anime.characters && anime.characters.edges) {
        anime.characters.edges.forEach(edge => {
          characters.push({
            ...edge.node,
            role: edge.role,
            anime: anime.title.english || anime.title.romaji,
            animeId: anime.id
          });
        });
      }
    });

    const shuffled = characters.sort(() => 0.5 - Math.random()).slice(0, 6);
    carousel.innerHTML = '';

    shuffled.forEach((char, i) => {
      const card = document.createElement('div');
      card.className = 'spotlight-card';
      card.style.animation = `cardReveal 0.6s ${i * 0.1}s forwards`;
      card.style.opacity = '0';
      card.innerHTML = `
        <img src="${char.image.medium}" alt="${char.name.full}">
        <div class="spotlight-info">
          <h4>${char.name.full}</h4>
          <p>${char.anime}</p>
          <span class="spotlight-role">${char.role}</span>
        </div>
      `;
      
      card.onclick = async () => {
        showToast('Loading anime...', 'fa-spinner fa-spin');
        try {
          const anime = await fetchFullAnimeById(char.animeId);
          showAnimeDetail(anime);
        } catch (e) {
          showToast('Failed to load', 'fa-exclamation-circle');
        }
      };
      
      carousel.appendChild(card);
    });
  } catch (error) {
    carousel.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>Failed to load spotlight.</p></div>`;
  }
}

// --- Compare Mode ---
function toggleCompare() {
  state.compareMode = !state.compareMode;
  if (state.compareMode) {
    showToast('Compare mode ON — click 2 anime cards', 'fa-scale-balanced');
    state.compareSlots = [null, null];
    document.getElementById('compareModal').classList.add('open');
    updateCompareUI();
  } else {
    closeCompare();
  }
}

function addToCompare(anime) {
  if (!state.compareMode) return;
  if (state.compareSlots[0] && state.compareSlots[0].id === anime.id) return;
  if (state.compareSlots[1] && state.compareSlots[1].id === anime.id) return;

  if (!state.compareSlots[0]) {
    state.compareSlots[0] = anime;
    showToast('Added to slot 1', 'fa-plus');
  } else if (!state.compareSlots[1]) {
    state.compareSlots[1] = anime;
    showToast('Added to slot 2', 'fa-plus');
  } else {
    state.compareSlots[1] = anime;
    showToast('Replaced slot 2', 'fa-plus');
  }
  updateCompareUI();
}

function updateCompareUI() {
  for (let i = 0; i < 2; i++) {
    const slot = document.getElementById(`compareSlot${i + 1}`);
    const anime = state.compareSlots[i];

    if (anime) {
      const title = anime.title.english || anime.title.romaji;
      const image = anime.coverImage.extraLarge || anime.coverImage.large;
      const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : 'N/A';
      
      slot.classList.add('filled');
      slot.innerHTML = `
        <div class="compare-anime">
          <img src="${image}" alt="${title}">
          <h3>${title}</h3>
          <div class="compare-stat"><span class="compare-stat-label">Score</span><span class="compare-stat-value ${getRatingClass(anime.averageScore / 10)}">${score}</span></div>
          <div class="compare-stat"><span class="compare-stat-label">Episodes</span><span class="compare-stat-value">${anime.episodes || '?'}</span></div>
          <div class="compare-stat"><span class="compare-stat-label">Status</span><span class="compare-stat-value">${anime.status || '?'}</span></div>
          <div class="compare-stat"><span class="compare-stat-label">Format</span><span class="compare-stat-value">${anime.format || '?'}</span></div>
          <div class="compare-stat"><span class="compare-stat-label">Year</span><span class="compare-stat-value">${anime.seasonYear || '?'}</span></div>
        </div>
      `;
    } else {
      slot.classList.remove('filled');
      slot.innerHTML = `
        <div class="compare-empty">
          <i class="fas fa-plus-circle"></i>
          <p>Click an anime to add</p>
        </div>
      `;
    }
  }
}

function closeCompare() {
  state.compareMode = false;
  state.compareSlots = [null, null];
  document.getElementById('compareModal').classList.remove('open');
}

// --- Keyboard Shortcuts ---
function openShortcuts() {
  document.getElementById('shortcutsModal').classList.add('open');
}

function closeShortcuts() {
  document.getElementById('shortcutsModal').classList.remove('open');
}

function scrollToSection(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

// --- Initialize ---
document.addEventListener('DOMContentLoaded', () => {
  console.log('✅ Aniverse script loaded');
  
  const savedTheme = localStorage.getItem('aniverse_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.getElementById('themeIcon').className = savedTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';

  createParticles();
  typeWriter();
  setupRevealObserver();
  setupMagneticButtons();

  fetchTrendingAnime();
  fetchSeasonalAnime();
  fetchTopRatedAnime();
  fetchManga();
  loadSpotlight();
  renderWatchlist();
  updateStats();
  nextQuote();

  document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchAnime();
  });

  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(section => {
      const top = section.offsetTop - 100;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);
      if (link && scrollY >= top && scrollY < top + height) {
        document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
        link.classList.add('active');
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

    if (e.key === 'Escape') {
      closeModal();
      closeCompare();
      closeShortcuts();
    }
    if (e.key === '/' || e.key === '?') {
      if (e.key === '?') {
        e.preventDefault();
        openShortcuts();
      } else {
        e.preventDefault();
        document.getElementById('searchInput').focus();
      }
    }
    if (e.key === 'r' || e.key === 'R') fetchRandomAnime();
    if (e.key === 't' || e.key === 'T') toggleTheme();
    if (e.key === 'c' || e.key === 'C') toggleCompare();
  });

  window.addEventListener('click', (e) => {
    if (e.target.id === 'animeModal') closeModal();
    if (e.target.id === 'compareModal') closeCompare();
    if (e.target.id === 'shortcutsModal') closeShortcuts();
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn, .icon-btn, .genre-chip, .list-tab');
    if (btn) createRipple(e, btn);
  });

  // --- Enhanced Interactive Features ---
  
  // Mouse Trail Effect
  let mouseTrailTimeout;
  document.addEventListener('mousemove', (e) => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      clearTimeout(mouseTrailTimeout);
      const trail = document.createElement('div');
      trail.className = 'mouse-trail';
      trail.style.left = e.clientX + 'px';
      trail.style.top = e.clientY + 'px';
      document.body.appendChild(trail);
      
      setTimeout(() => {
        trail.style.opacity = '0';
        trail.style.transform = 'scale(0.5)';
      }, 50);
      
      setTimeout(() => trail.remove(), 500);
      
      mouseTrailTimeout = setTimeout(() => {}, 100);
    }
  });

  // Sparkle Effect on Click
  document.addEventListener('click', (e) => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      for (let i = 0; i < 8; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.style.left = e.clientX + 'px';
        sparkle.style.top = e.clientY + 'px';
        const angle = (i / 8) * Math.PI * 2;
        const velocity = 30 + Math.random() * 30;
        sparkle.style.transform = `translate(${Math.cos(angle) * velocity}px, ${Math.sin(angle) * velocity}px)`;
        document.body.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 1000);
      }
    }
  });

  // Add interactive classes to elements
  function addInteractiveClasses() {
    // Add hover-scale to anime cards
    document.querySelectorAll('.anime-card').forEach(card => {
      card.classList.add('hover-scale-card', 'gradient-border-animated', 'interactive-glow');
    });

    // Add wave text to logo
    const logoText = document.querySelector('.logo-text');
    if (logoText) {
      logoText.innerHTML = logoText.textContent.split('').map((char, i) => 
        `<span style="animation-delay: ${i * 0.05}s">${char}</span>`
      ).join('');
      logoText.classList.add('wave-text');
    }

    // Add neon effect to hero title
    const heroTitle = document.querySelector('.hero h1');
    if (heroTitle) {
      heroTitle.classList.add('neon-text');
    }

    // Add pulse to live badge
    const liveBadge = document.querySelector('.live-badge');
    if (liveBadge) {
      liveBadge.classList.add('pulse-interactive');
    }

    // Add float to particles
    document.querySelectorAll('.particle').forEach(p => {
      p.classList.add('float-interactive');
    });

    // Add shimmer to buttons
    document.querySelectorAll('.btn-primary').forEach(btn => {
      btn.classList.add('shimmer-interactive');
    });

    // Add tooltip to icon buttons
    document.querySelectorAll('.icon-btn').forEach(btn => {
      const title = btn.getAttribute('title');
      if (title) {
        btn.classList.add('interactive-tooltip');
        btn.setAttribute('data-tooltip', title);
      }
    });

    // Add glitch effect to random anime button
    const randomBtn = document.querySelector('button[onclick="fetchRandomAnime()"]');
    if (randomBtn) {
      randomBtn.classList.add('glitch-hover');
      randomBtn.setAttribute('data-text', 'Random Anime');
    }

    // Add rainbow border to theme toggle
    const themeBtn = document.getElementById('themeBtn');
    if (themeBtn) {
      themeBtn.classList.add('rainbow-border');
    }

    // Add elastic bounce to stat cards
    document.querySelectorAll('.stat-card').forEach((card, i) => {
      card.classList.add('elastic-bounce');
      card.style.animationDelay = `${i * 0.1}s`;
    });

    // Add tilt effect to character cards
    document.querySelectorAll('.character-card, .spotlight-card').forEach(card => {
      card.classList.add('tilt-card');
      const inner = card.querySelector('.character-info, .spotlight-info');
      if (inner) inner.classList.add('tilt-content');
    });

    // Add typing dots to loading states
    document.querySelectorAll('.loading-dots').forEach(el => {
      el.innerHTML = '<span></span><span></span><span></span>';
      el.classList.add('typing-dots');
    });
  }

  // Confetti Celebration
  function triggerConfetti(x, y) {
    const colors = ['#8b5cf6', '#3b82f6', '#ec4899', '#22c55e', '#fbbf24'];
    for (let i = 0; i < 50; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti';
      confetti.style.left = x + 'px';
      confetti.style.top = y + 'px';
      confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
      confetti.style.animationDuration = (2 + Math.random() * 2) + 's';
      document.body.appendChild(confetti);
      setTimeout(() => confetti.remove(), 4000);
    }
  }

  // Trigger confetti on adding to watchlist
  const originalToggleWatchlist = window.toggleWatchlist;
  if (originalToggleWatchlist) {
    window.toggleWatchlist = function(id, status = 'watching') {
      const result = originalToggleWatchlist(id, status);
      if (result && !state.watchlist.some(w => w.id === id)) {
        const btn = event.target.closest('button');
        if (btn) {
          const rect = btn.getBoundingClientRect();
          triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
      }
      return result;
    };
  }

  // Initialize enhanced features after DOM is loaded
  setTimeout(addInteractiveClasses, 100);
});