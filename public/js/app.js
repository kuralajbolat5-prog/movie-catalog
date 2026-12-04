(() => {
  const TOKEN_KEY = 'movieCatalogToken';
  const LIST_KEY = 'movieCatalogSavedMovies';
  let sessionPromise;

  class ApiError extends Error {
    constructor(message, status, code) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
      this.code = code;
    }
  }

  const errorMessages = {
    AUTHENTICATION_REQUIRED: 'Войдите в систему, чтобы продолжить.',
    AUTH_UNAVAILABLE: 'Авторизация временно недоступна.',
    DUPLICATE_RESOURCE: 'Запись с такими данными уже существует.',
    FORBIDDEN: 'Недостаточно прав для выполнения этого действия.',
    INVALID_CREDENTIALS: 'Неверная электронная почта или пароль.',
    INVALID_ID: 'Указан неверный идентификатор.',
    INVALID_TMDB_ID: 'Укажите корректный положительный ID фильма в TMDB.',
    INVALID_TOKEN: 'Срок действия токена истёк или он недействителен. Войдите снова.',
    INTERNAL_ERROR: 'Произошла ошибка. Попробуйте ещё раз позже.',
    MALFORMED_JSON: 'Не удалось обработать данные запроса.',
    MOVIE_NOT_FOUND: 'Фильм не найден.',
    NOT_FOUND: 'Запрошенная страница или данные не найдены.',
    RATE_LIMITED: 'Слишком много попыток. Попробуйте ещё раз позже.',
    DATABASE_UNAVAILABLE: 'База данных временно недоступна.',
    GENRE_NOT_FOUND: 'Жанр не найден.',
    ACTOR_NOT_FOUND: 'Актёр не найден.',
    DIRECTOR_NOT_FOUND: 'Режиссёр не найден.',
    TMDB_INVALID_RESPONSE: 'TMDB вернул некорректный ответ.',
    TMDB_MOVIE_NOT_FOUND: 'Фильм не найден в TMDB.',
    TMDB_UNAVAILABLE: 'Сервис TMDB временно недоступен.',
    VALIDATION_ERROR: 'Проверьте правильность заполнения данных.',
    MISSING_CREDENTIALS: 'Укажите электронную почту и пароль.',
    REQUEST_ERROR: 'Не удалось выполнить запрос.'
  };

  function errorMessage(error) {
    if (error && errorMessages[error.code]) return errorMessages[error.code];
    if (error && error.status === 401) return 'Войдите в систему, чтобы продолжить.';
    if (error && error.status === 403) return 'Недостаточно прав для выполнения этого действия.';
    if (error && error.status === 404) return 'Запрошенные данные не найдены.';
    if (error && error.status === 409) return 'Запись с такими данными уже существует.';
    if (error && error.status === 422) return 'Проверьте правильность заполнения данных.';
    if (error && error.status === 429) return 'Слишком много попыток. Попробуйте ещё раз позже.';
    if (error && error.status >= 500) return 'Произошла ошибка. Попробуйте ещё раз позже.';
    return 'Не удалось выполнить запрос. Попробуйте ещё раз.';
  }

  const genreLabels = {
    Action: 'Боевик',
    Adventure: 'Приключения',
    Animation: 'Анимация',
    Comedy: 'Комедия',
    Crime: 'Криминал',
    Documentary: 'Документальный фильм',
    Drama: 'Драма',
    Family: 'Семейный',
    Fantasy: 'Фэнтези',
    History: 'История',
    Horror: 'Ужасы',
    Music: 'Музыка',
    Mystery: 'Детектив',
    Romance: 'Мелодрама',
    'Science Fiction': 'Фантастика',
    'TV Movie': 'Телефильм',
    Thriller: 'Триллер',
    War: 'Военный',
    Western: 'Вестерн'
  };

  function genreLabel(name) {
    return genreLabels[name] || name;
  }

  const token = () => sessionStorage.getItem(TOKEN_KEY);
  const bySelector = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function showMessage(element, message, isSuccess = false) {
    if (!element) return;
    element.textContent = message;
    element.classList.toggle('is-success', isSuccess);
  }

  async function requestJson(path, options = {}) {
    const headers = new Headers(options.headers || {});
    if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    if (token() && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token()}`);

    const response = await fetch(path, { ...options, headers });
    const responseText = await response.text();
    let payload = null;
    if (responseText) {
      try {
        payload = JSON.parse(responseText);
      } catch {
        throw new ApiError('Сервер вернул некорректный ответ.', response.status);
      }
    }

    if (!response.ok) {
      const error = payload && payload.error;
      throw new ApiError(
        error && error.message ? error.message : `Ошибка запроса (${response.status}).`,
        response.status,
        error && error.code
      );
    }
    return payload;
  }

  function currentUser() {
    if (!token()) return Promise.reject(new ApiError('Войдите в систему, чтобы продолжить.', 401, 'AUTHENTICATION_REQUIRED'));
    if (!sessionPromise) {
      sessionPromise = requestJson('/api/users/me').then((result) => result.user);
    }
    return sessionPromise;
  }

  function savedMovieIds() {
    try {
      const value = JSON.parse(localStorage.getItem(LIST_KEY) || '[]');
      return Array.isArray(value) ? value.map(String) : [];
    } catch {
      return [];
    }
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]);
  }

  function safeImageUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value, window.location.origin);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  function updateFavoriteButtons() {
    const ids = savedMovieIds();
    all('[data-favorite]').forEach((button) => {
      const isSaved = ids.includes(button.dataset.movieId);
      const label = bySelector('[data-favorite-label]', button);
      const icon = bySelector('[data-favorite-icon]', button);
      if (label) label.textContent = isSaved ? 'В моём списке' : (button.closest('.detail-actions') ? 'Добавить в мой список' : 'Мой список');
      if (icon) icon.textContent = isSaved ? '✓' : '＋';
      button.setAttribute('aria-pressed', String(isSaved));
    });
  }

  function initFavorites() {
    updateFavoriteButtons();
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-favorite]');
      if (!button) return;
      const ids = savedMovieIds();
      const id = button.dataset.movieId;
      const next = ids.includes(id) ? ids.filter((savedId) => savedId !== id) : [...ids, id];
      localStorage.setItem(LIST_KEY, JSON.stringify(next));
      updateFavoriteButtons();
      renderSavedMovies();
    });
  }

  async function updateAuthNavigation() {
    const guest = bySelector('[data-guest-actions]');
    const member = bySelector('[data-member-actions]');
    const adminLink = bySelector('[data-admin-link]');
    if (!token()) {
      if (guest) guest.hidden = false;
      if (member) member.hidden = true;
      return;
    }

    try {
      const user = await currentUser();
      if (guest) guest.hidden = true;
      if (member) member.hidden = false;
      if (adminLink) adminLink.hidden = user.role !== 'admin';
    } catch (error) {
      if (error.status === 401) {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionPromise = null;
        if (guest) guest.hidden = false;
        if (member) member.hidden = true;
        return;
      }
      console.error('Unable to verify the current session:', error);
    }
  }

  function initHeader() {
    const toggle = bySelector('[data-nav-toggle]');
    const nav = bySelector('[data-primary-nav]');
    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
        nav.classList.toggle('is-open', open);
      });
      nav.addEventListener('click', (event) => {
        if (event.target.closest('a')) {
          toggle.setAttribute('aria-expanded', 'false');
          toggle.setAttribute('aria-label', 'Открыть меню');
          nav.classList.remove('is-open');
        }
      });
    }

    const year = bySelector('[data-current-year]');
    if (year) year.textContent = String(new Date().getFullYear());

    const globalSearch = bySelector('[data-global-search-form]');
    if (globalSearch) {
      globalSearch.addEventListener('submit', (event) => {
        const input = bySelector('[data-global-search]', globalSearch);
        const catalogSearch = bySelector('[data-movie-search]');
        if (!catalogSearch) return;
        event.preventDefault();
        catalogSearch.value = input.value.trim();
        applyMovieFilters();
        bySelector('[data-catalog]')?.scrollIntoView({ behavior: 'smooth' });
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        event.preventDefault();
        bySelector('[data-global-search]')?.focus();
      }
    });

    all('[data-logout]').forEach((button) => {
      button.addEventListener('click', () => {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionPromise = null;
        window.location.assign('/');
      });
    });
    updateAuthNavigation();
  }

  function initPosters() {
    all('[data-poster-image]').forEach((image) => {
      image.addEventListener('error', () => {
        image.hidden = true;
        const placeholder = bySelector('[data-poster-placeholder]', image.parentElement);
        if (placeholder) placeholder.hidden = false;
      }, { once: true });
    });
  }

  function initHero() {
    const hero = bySelector('[data-hero]');
    if (!hero || hero.dataset.empty !== 'true') return;

    const loading = bySelector('[data-hero-loading]', hero);
    let image = bySelector('[data-hero-image]', hero);
    if (loading) loading.hidden = false;
    requestJson(`/api/tmdb/movies/${encodeURIComponent(hero.dataset.tmdbId)}`)
      .then(({ movie }) => {
        if (!movie) return;
        const title = bySelector('[data-hero-title]', hero);
        const description = bySelector('[data-hero-description]', hero);
        const meta = bySelector('[data-hero-meta]', hero);
        if (title && movie.title) title.textContent = movie.title;
        if (description && movie.overview) description.textContent = movie.overview;
        if (meta) {
          const year = movie.releaseDate ? movie.releaseDate.slice(0, 4) : '';
          const genres = Array.isArray(movie.genres) ? movie.genres.map((genre) => genreLabel(genre.name)).join(' · ') : '';
          const rating = Number.isFinite(movie.rating) ? movie.rating.toFixed(1) : '';
          meta.innerHTML = [
            year && `<span>${escapeHtml(year)}</span>`,
            genres && `<span class="meta-divider"></span><span>${escapeHtml(genres)}</span>`,
            rating && `<span class="rating-pill"><span>★</span> ${escapeHtml(rating)}</span>`
          ].filter(Boolean).join('');
        }
        const posterUrl = safeImageUrl(movie.backdropUrl || movie.posterUrl);
        if (posterUrl) {
          if (!image) {
            image = document.createElement('img');
            image.className = 'hero-image';
            image.alt = '';
            image.dataset.heroImage = '';
            bySelector('.hero-image-wrap', hero)?.prepend(image);
            image.addEventListener('error', () => { image.hidden = true; }, { once: true });
          }
          image.src = posterUrl;
          image.hidden = false;
        }
      })
      .catch((error) => {
        if (error.status !== 503 && error.status !== 404) console.error('Unable to load the TMDB hero:', error);
      })
      .finally(() => {
        if (loading) loading.hidden = true;
      });
  }

  function applyMovieFilters() {
    const grid = bySelector('[data-movie-grid]');
    if (!grid) return;
    const cards = all('[data-movie-card]', grid);
    const query = (bySelector('[data-movie-search]')?.value || '').trim().toLowerCase();
    const genre = bySelector('[data-genre-filter]')?.value || '';
    const year = bySelector('[data-year-filter]')?.value || '';
    const sort = bySelector('[data-rating-sort]')?.value || 'featured';

    cards.forEach((card) => {
      const matchesQuery = !query || card.dataset.searchText.includes(query);
      const matchesGenre = !genre || card.dataset.genres.split('|').includes(genre);
      const matchesYear = !year || card.dataset.year === year;
      card.hidden = !(matchesQuery && matchesGenre && matchesYear);
    });

    const visibleCards = cards.filter((card) => !card.hidden);
    if (sort === 'release-desc') visibleCards.sort((a, b) => Number(b.dataset.year) - Number(a.dataset.year));
    if (sort === 'rating-desc') visibleCards.sort((a, b) => Number(b.dataset.rating) - Number(a.dataset.rating));
    if (sort === 'rating-asc') visibleCards.sort((a, b) => Number(a.dataset.rating) - Number(b.dataset.rating));
    if (sort === 'featured') visibleCards.sort((a, b) => Number(a.style.getPropertyValue('--card-index')) - Number(b.style.getPropertyValue('--card-index')));
    visibleCards.forEach((card) => grid.append(card));

    const count = bySelector('[data-visible-count]');
    if (count) count.textContent = String(visibleCards.length);
    const empty = bySelector('[data-filter-empty]');
    if (empty) empty.hidden = visibleCards.length > 0;
  }

  function initCatalogFilters() {
    const catalog = bySelector('[data-catalog]');
    if (!catalog) return;
    ['input', 'change'].forEach((eventName) => {
      catalog.addEventListener(eventName, (event) => {
        if (event.target.matches('[data-movie-search], [data-genre-filter], [data-year-filter], [data-rating-sort]')) {
          applyMovieFilters();
        }
      });
    });
    bySelector('[data-reset-filters]')?.addEventListener('click', () => {
      const search = bySelector('[data-movie-search]');
      const genre = bySelector('[data-genre-filter]');
      const year = bySelector('[data-year-filter]');
      const sort = bySelector('[data-rating-sort]');
      if (search) search.value = '';
      if (genre) genre.value = '';
      if (year) year.value = '';
      if (sort) sort.value = 'featured';
      applyMovieFilters();
    });

    const query = new URLSearchParams(window.location.search).get('q');
    if (query) {
      const search = bySelector('[data-movie-search]');
      const globalSearch = bySelector('[data-global-search]');
      if (search) search.value = query;
      if (globalSearch) globalSearch.value = query;
      applyMovieFilters();
    }
  }

  async function loadReviews() {
    const section = bySelector('[data-reviews]');
    if (!section) return;
    const list = bySelector('[data-review-list]', section);
    const count = bySelector('[data-review-count]', section);
    const formAccess = bySelector('[data-review-access]', section);
    const signin = bySelector('[data-review-signin]', section);
    if (formAccess) formAccess.hidden = !token();
    if (signin) signin.hidden = Boolean(token());

    try {
      const reviews = await requestJson('/api/reviews');
      const movieId = section.dataset.movieId;
      const movieReviews = reviews.filter((review) => {
        const reviewMovieId = typeof review.movie === 'object' ? review.movie?._id : review.movie;
        return String(reviewMovieId) === movieId;
      });
      if (count) {
        const plural = new Intl.PluralRules('ru').select(movieReviews.length);
        const label = plural === 'one' ? 'отзыв' : plural === 'few' ? 'отзыва' : 'отзывов';
        count.textContent = `${movieReviews.length} ${label}`;
      }
      if (!list) return;
      if (!movieReviews.length) {
        list.innerHTML = '<div class="review-empty">Отзывов пока нет. Оставьте первый отзыв.</div>';
        return;
      }
      list.innerHTML = movieReviews.map((review) => {
        const user = typeof review.user === 'object' ? review.user : null;
        const name = user?.name || 'Любитель кино';
        const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
        const date = review.createdAt ? new Date(review.createdAt) : null;
        const formattedDate = date && !Number.isNaN(date.valueOf())
          ? date.toLocaleDateString('ru-RU', { year: 'numeric', month: 'short', day: 'numeric' })
          : '';
        return `<article class="review-card">
          <div class="review-card-top">
            <div class="review-author"><span class="review-avatar">${escapeHtml(initials || 'MC')}</span><span><strong>${escapeHtml(name)}</strong><time>${escapeHtml(formattedDate)}</time></span></div>
            <span class="review-score">★ ${escapeHtml(Number(review.rating).toFixed(1))} / 10</span>
          </div>
          <p>${escapeHtml(review.comment)}</p>
        </article>`;
      }).join('');
    } catch (error) {
      if (count) count.textContent = 'Отзывы недоступны';
      if (list) list.innerHTML = `<p class="form-message">${escapeHtml(errorMessage(error))}</p>`;
    }
  }

  function initReviewForm() {
    const section = bySelector('[data-reviews]');
    const form = bySelector('[data-review-form]', section || document);
    if (!form || !section) return;
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const message = bySelector('[data-review-message]', form);
      const formData = new FormData(form);
      const submit = bySelector('button[type="submit"]', form);
      if (submit) submit.disabled = true;
      showMessage(message, '');
      try {
        await requestJson('/api/reviews', {
          method: 'POST',
          body: JSON.stringify({
            movie: section.dataset.movieId,
            rating: Number(formData.get('rating')),
            comment: String(formData.get('comment') || '').trim()
          })
        });
        form.reset();
        showMessage(message, 'Ваш отзыв опубликован.', true);
        await loadReviews();
      } catch (error) {
        showMessage(message, errorMessage(error));
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  }

  async function renderSavedMovies() {
    const container = bySelector('[data-saved-list]');
    if (!container) return;
    const ids = savedMovieIds();
    if (!ids.length) {
      container.innerHTML = '<p class="muted-copy">Добавьте первый фильм в свою коллекцию.</p>';
      return;
    }
    try {
      const movies = await requestJson('/api/movies');
      const saved = movies.filter((movie) => ids.includes(String(movie._id)));
      if (!saved.length) {
        container.innerHTML = '<p class="muted-copy">Сохранённых фильмов больше нет в каталоге.</p>';
        return;
      }
      container.innerHTML = saved.map((movie) => {
        const image = safeImageUrl(movie.poster);
        const poster = image
          ? `<img src="${escapeHtml(image)}" alt="" loading="lazy">`
          : '<div class="poster-placeholder"><span>MC</span></div>';
        return `<a class="saved-film" href="/movies/${encodeURIComponent(movie._id)}">${poster}<span class="saved-film-info"><strong>${escapeHtml(movie.title)}</strong><span>${escapeHtml(movie.releaseYear)} · ★ ${escapeHtml(Number(movie.rating || 0).toFixed(1))}</span></span></a>`;
      }).join('');
    } catch (error) {
      container.innerHTML = `<p class="form-message">${escapeHtml(errorMessage(error))}</p>`;
    }
  }

  async function initProfile() {
    const page = bySelector('[data-profile-page]');
    if (!page) return;
    const message = bySelector('[data-profile-message]', page);
    try {
      const user = await currentUser();
      all('[data-profile-name]', page).forEach((element) => { element.textContent = user.name; });
      const email = bySelector('[data-profile-email]', page);
      const role = bySelector('[data-profile-role]', page);
      const initials = bySelector('[data-profile-initials]', page);
      if (email) email.textContent = user.email;
      if (role) role.textContent = user.role === 'admin' ? 'Администратор' : 'Пользователь';
      if (initials) initials.textContent = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
      await renderSavedMovies();
    } catch (error) {
      showMessage(message, errorMessage(error));
      if (error.status === 401) window.location.replace('/login');
    }
  }

  function initAuthForms() {
    const loginForm = bySelector('[data-login-form]');
    if (loginForm) {
      loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const submit = bySelector('button[type="submit"]', loginForm);
        const message = bySelector('[data-form-message]', loginForm);
        const fields = new FormData(loginForm);
        if (submit) submit.disabled = true;
        showMessage(message, '');
        try {
          const result = await requestJson('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email: fields.get('email'), password: fields.get('password') })
          });
          sessionStorage.setItem(TOKEN_KEY, result.token);
          sessionPromise = Promise.resolve(result.user);
          window.location.assign('/profile');
        } catch (error) {
          showMessage(message, errorMessage(error));
        } finally {
          if (submit) submit.disabled = false;
        }
      });
    }

    const registerForm = bySelector('[data-register-form]');
    if (registerForm) {
      registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const submit = bySelector('button[type="submit"]', registerForm);
        const message = bySelector('[data-form-message]', registerForm);
        const fields = new FormData(registerForm);
        if (fields.get('password') !== fields.get('passwordConfirmation')) {
          showMessage(message, 'Пароли не совпадают.');
          return;
        }
        const credentials = { name: fields.get('name'), email: fields.get('email'), password: fields.get('password') };
        if (submit) submit.disabled = true;
        showMessage(message, '');
        try {
          await requestJson('/api/auth/register', { method: 'POST', body: JSON.stringify(credentials) });
          const result = await requestJson('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email: credentials.email, password: credentials.password })
          });
          sessionStorage.setItem(TOKEN_KEY, result.token);
          sessionPromise = Promise.resolve(result.user);
          window.location.assign('/profile');
        } catch (error) {
          showMessage(message, errorMessage(error));
        } finally {
          if (submit) submit.disabled = false;
        }
      });
    }
  }

  async function protectAdminPage(page) {
    const content = bySelector('[data-admin-content]', page);
    const denied = bySelector('[data-admin-denied]', page);
    try {
      const user = await currentUser();
      if (user.role !== 'admin') {
        if (denied) denied.hidden = false;
        return false;
      }
      if (content) content.hidden = false;
      return true;
    } catch (error) {
      if (denied) denied.hidden = false;
      if (error.status !== 401) {
        const message = bySelector('[data-admin-message]', page);
        showMessage(message, errorMessage(error));
      }
      return false;
    }
  }

  async function initAdminDashboard() {
    const page = bySelector('[data-admin-dashboard]');
    if (!page || !(await protectAdminPage(page))) return;
    const message = bySelector('[data-admin-message]', page);
    try {
      const [movies, genres, actors, reviews] = await Promise.all([
        requestJson('/api/movies'),
        requestJson('/api/genres'),
        requestJson('/api/actors'),
        requestJson('/api/reviews')
      ]);
      bySelector('[data-count-movies]', page).textContent = String(movies.length);
      bySelector('[data-count-genres]', page).textContent = String(genres.length);
      bySelector('[data-count-actors]', page).textContent = String(actors.length);
      bySelector('[data-count-reviews]', page).textContent = String(reviews.length);
    } catch (error) {
      showMessage(message, errorMessage(error));
    }
  }

  function setSelectOptions(select, items, placeholder, formatLabel = (item) => item.name) {
    if (!select) return;
    const first = placeholder ? `<option value="">${escapeHtml(placeholder)}</option>` : '';
    select.innerHTML = first + items.map((item) => `<option value="${escapeHtml(item._id)}">${escapeHtml(formatLabel(item))}</option>`).join('');
  }

  function movieListItem(movie) {
    const row = document.createElement('article');
    row.className = 'managed-row';
    row.dataset.movieId = movie._id;
    const imageUrl = safeImageUrl(movie.poster);
    if (imageUrl) {
      const image = document.createElement('img');
      image.src = imageUrl;
      image.alt = '';
      image.loading = 'lazy';
      row.append(image);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'poster-placeholder';
      placeholder.innerHTML = '<span>MC</span>';
      row.append(placeholder);
    }

    const info = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = movie.title;
    const meta = document.createElement('p');
    const genreNames = Array.isArray(movie.genre) ? movie.genre.map((genre) => genreLabel(genre.name)).join(', ') : '';
    meta.textContent = `${movie.releaseYear} · ${genreNames} · ★ ${Number(movie.rating || 0).toFixed(1)}`;
    info.append(title, meta);
    row.append(info);

    const details = document.createElement('a');
    details.className = 'button button-outline';
    details.href = `/movies/${encodeURIComponent(movie._id)}`;
    details.textContent = 'Подробнее';
    row.append(details);

    const remove = document.createElement('button');
    remove.className = 'button button-outline delete-button';
    remove.type = 'button';
    remove.dataset.deleteMovie = movie._id;
    remove.textContent = 'Удалить';
    row.append(remove);
    return row;
  }

  async function loadManagedMovies(list, count, message) {
    list.innerHTML = '<div class="skeleton skeleton-row"></div><div class="skeleton skeleton-row"></div>';
    try {
      const movies = await requestJson('/api/movies');
      list.replaceChildren(...movies.map(movieListItem));
      if (count) {
        const plural = new Intl.PluralRules('ru').select(movies.length);
        const label = plural === 'one' ? 'фильм' : plural === 'few' ? 'фильма' : 'фильмов';
        count.textContent = `${movies.length} ${label}`;
      }
      if (!movies.length) {
        const empty = document.createElement('p');
        empty.className = 'muted-copy';
        empty.textContent = 'Фильмов пока нет. Добавьте первый фильм выше.';
        list.append(empty);
      }
    } catch (error) {
      list.innerHTML = '';
      showMessage(message, errorMessage(error));
    }
  }

  async function initAdminMovies() {
    const page = bySelector('[data-admin-movies]');
    if (!page || !(await protectAdminPage(page))) return;
    const message = bySelector('[data-form-message]', page);
    const tmdbMessage = bySelector('[data-tmdb-message]', page);
    const list = bySelector('[data-managed-list]', page);
    const count = bySelector('[data-managed-count]', page);
    const form = bySelector('[data-admin-movie-form]', page);
    const genreSelect = bySelector('[data-genre-options]', page);
    const actorSelect = bySelector('[data-actor-options]', page);
    const directorSelect = bySelector('[data-director-options]', page);

    try {
      const [genres, actors, directors] = await Promise.all([
        requestJson('/api/genres'),
        requestJson('/api/actors'),
        requestJson('/api/directors')
      ]);
      setSelectOptions(genreSelect, genres, '', (genre) => genreLabel(genre.name));
      setSelectOptions(actorSelect, actors);
      setSelectOptions(directorSelect, directors, 'Выберите режиссёра');
    } catch (error) {
      showMessage(message, `Не удалось загрузить данные каталога: ${errorMessage(error)}`);
    }

    await loadManagedMovies(list, count, message);

    bySelector('[data-tmdb-import]', page)?.addEventListener('click', async (event) => {
      const button = event.currentTarget;
      const tmdbId = bySelector('#tmdb-id', page)?.value.trim();
      if (!tmdbId) {
        showMessage(tmdbMessage, 'Сначала укажите ID фильма в TMDB.');
        return;
      }
      button.disabled = true;
      showMessage(tmdbMessage, 'Загружаем данные о фильме...');
      try {
        const { movie } = await requestJson(`/api/tmdb/movies/${encodeURIComponent(tmdbId)}`);
        if (!movie) throw new Error('TMDB не вернул данные о фильме.');
        form.elements.title.value = movie.title || '';
        form.elements.description.value = movie.overview || '';
        form.elements.releaseYear.value = movie.releaseDate ? movie.releaseDate.slice(0, 4) : '';
        form.elements.duration.value = movie.runtime || '';
        form.elements.rating.value = Number.isFinite(movie.rating) ? movie.rating.toFixed(1) : '0';
        form.elements.poster.value = movie.posterUrl || '';

        const tmdbGenres = (movie.genres || []).map((genre) => genreLabel(genre.name).toLowerCase());
        Array.from(genreSelect.options).forEach((option) => {
          option.selected = tmdbGenres.includes(option.textContent.toLowerCase());
        });
        showMessage(
          tmdbMessage,
          movie.posterUrl ? 'Данные загружены. Проверьте связи с каталогом и сохраните фильм.' : 'Данные загружены, но в TMDB нет постера этого фильма.',
          true
        );
      } catch (error) {
        showMessage(tmdbMessage, error instanceof ApiError ? errorMessage(error) : 'Не удалось загрузить данные о фильме.');
      } finally {
        button.disabled = false;
      }
    });

    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submit = bySelector('button[type="submit"]', form);
      const fields = new FormData(form);
      if (submit) submit.disabled = true;
      showMessage(message, '');
      const payload = {
        title: String(fields.get('title') || '').trim(),
        description: String(fields.get('description') || '').trim(),
        releaseYear: Number(fields.get('releaseYear')),
        genre: Array.from(genreSelect.selectedOptions, (option) => option.value),
        actors: Array.from(actorSelect.selectedOptions, (option) => option.value),
        director: fields.get('director'),
        duration: Number(fields.get('duration')),
        poster: String(fields.get('poster') || '').trim(),
        rating: Number(fields.get('rating'))
      };
      try {
        await requestJson('/api/movies', { method: 'POST', body: JSON.stringify(payload) });
        form.reset();
        form.elements.rating.value = '0';
        showMessage(message, 'Фильм успешно добавлен.', true);
        await loadManagedMovies(list, count, message);
      } catch (error) {
        showMessage(message, errorMessage(error));
      } finally {
        if (submit) submit.disabled = false;
      }
    });

    list?.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-delete-movie]');
      if (!button) return;
      const confirmed = window.confirm('Удалить этот фильм из каталога?');
      if (!confirmed) return;
      button.disabled = true;
      try {
        await requestJson(`/api/movies/${encodeURIComponent(button.dataset.deleteMovie)}`, { method: 'DELETE' });
        showMessage(message, 'Фильм успешно удалён.', true);
        await loadManagedMovies(list, count, message);
      } catch (error) {
        showMessage(message, errorMessage(error));
        button.disabled = false;
      }
    });
  }

  initHeader();
  initPosters();
  initFavorites();
  initHero();
  initCatalogFilters();
  initReviewForm();
  loadReviews();
  initAuthForms();
  initProfile();
  initAdminDashboard();
  initAdminMovies();
})();
