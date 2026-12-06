const grid = document.getElementById('movie-grid');
const template = document.getElementById('movie-card-template');

// Модальное окно
const modal = document.getElementById('modal');
const modalPoster = document.getElementById('modal-poster');
const modalTitle = document.getElementById('modal-title');
const modalTags = document.getElementById('modal-tags');
const modalDescription = document.getElementById('modal-description');
const modalTrailer = document.getElementById('modal-trailer');
const modalChoose = document.getElementById('modal-choose');
const modalClose = document.getElementById('modal-close');

// Форма
const form = document.getElementById('pick-form');
const formMovie = document.getElementById('form-movie');
const formStatus = document.getElementById('form-status');
const formSection = document.getElementById('form-section');

let currentMovie = null;

const GENRE_CLASSES = {
  'Комедия': 'genre-comedy',
  'Романтика': 'genre-romance',
  'Фантастика': 'genre-scifi',
  'Драма': 'genre-drama',
  'Фэнтези': 'genre-fantasy',
  'Приключения': 'genre-adventure',
  'Мультфильм': 'genre-multfilm'
};

function renderTags(container, movie) {
  container.innerHTML = '';

  // Жанры — с цветом
  movie.genres.forEach(genre => {
    const span = document.createElement('span');
    span.className = 'tag ' + (GENRE_CLASSES[genre] || '');
    span.textContent = genre;
    container.appendChild(span);
  });

  // Год и рейтинг — обычные серые теги
  [String(movie.year), '★ ' + movie.rating].forEach(text => {
    const span = document.createElement('span');
    span.className = 'tag';
    span.textContent = text;
    container.appendChild(span);
  });
}

async function loadMovies() {
  try {
    const res = await fetch('movies.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const movies = await res.json();

    movies.forEach((movie, i) => {
      const card = template.content.firstElementChild.cloneNode(true);
      card.style.animationDelay = (i * 0.03) + 's';
      const img = card.querySelector('.card-poster');
      img.src = movie.poster;
      img.alt = movie.title;
      card.querySelector('.card-title').textContent = movie.title;
      renderTags(card.querySelector('.tags'), movie);

      const open = () => openModal(movie);
      card.addEventListener('click', open);
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });

      grid.appendChild(card);
    });
  } catch (err) {
    grid.innerHTML = '<p>Не удалось загрузить список фильмов. Проверь movies.json.</p>';
    console.error(err);
  }
}

function openModal(movie) {
  currentMovie = movie;
  modalPoster.src = movie.poster;
  modalPoster.alt = movie.title;
  modalTitle.textContent = `${movie.title} (${movie.year})`;
  renderTags(modalTags, movie);
  modalDescription.textContent = movie.description;

  if (movie.trailer) {
    modalTrailer.href = movie.trailer;
    modalTrailer.style.display = 'block';
  } else {
    modalTrailer.style.display = 'none';
  }

  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
}

function closeModal() {
    modal.classList.add('hidden');
    document.body.classList.remove('modal-open'); // ← возвращаем скролл
    currentMovie = null;
}

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
});

modalChoose.addEventListener('click', () => {
  if (!currentMovie) return;
  formMovie.value = currentMovie.title;
  closeModal();
  formSection.scrollIntoView({ behavior: 'smooth' });
});

function launchConfetti() {
  const colors = ['#e50914', '#f9a825', '#00bcd4', '#9c27b0', '#4caf50', '#e91e63'];
  for (let i = 0; i < 70; i++) {
    const el = document.createElement('div');
    el.className = 'confetti';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.animationDelay = (Math.random() * 0.4) + 's';
    el.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
}

// AJAX-отправка в Formspree
form.addEventListener('submit', async e => {
  e.preventDefault();
  formStatus.textContent = 'Отправляем…';
  formStatus.className = 'form-status';

  try {
    const res = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    });

    if (res.ok) {
      formStatus.textContent = 'Заявка отправлена! 🎉';
      formStatus.className = 'form-status ok';
      launchConfetti();
      form.reset();
    } else {
      throw new Error('HTTP ' + res.status);
    }
  } catch (err) {
    formStatus.textContent = 'Не удалось отправить. Попробуй ещё раз.';
    formStatus.className = 'form-status err';
    console.error(err);
  }
});

loadMovies();