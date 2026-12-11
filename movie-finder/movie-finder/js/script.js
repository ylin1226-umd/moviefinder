// ============================================
// MOVIE FINDER - Browse page
// Skills used: fetch + async/await + try/catch (Tutorial 6),
// forEach / filter / map / find (Tutorial 5),
// events, classList, template literals (Tutorial 4)
// ============================================

import { fetchMovies } from './model.js';
import { updateStatus } from './status.js';

// ── 1. DATA: what are we tracking? ──────────
let movies = [];                 // filled in after fetch() succeeds
let activeGenre = 'All';         // which genre button is selected
let detailsOpener = null;        // the button that opened the details panel
const STORAGE_KEY = 'movieFinderFavorites';   // the label on the saved note

// Read the saved favorites (or start empty if there are none / the data is broken)
const loadFavorites = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
};

const favorites = new Set(loadFavorites());   // ids of favorited movies (saved in the browser)

// Write the current favorites back to the browser
const saveFavorites = () => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...favorites]));
    } catch (error) {
        console.error('Could not save favorites:', error);
    }
};

// ── 2. ELEMENTS: find everything once ───────
const retryButton     = document.querySelector('#retry-button');
const controls        = document.querySelector('#controls');
const searchInput     = document.querySelector('#search-input');
const ratingSelect    = document.querySelector('#rating-select');
const favoritesOnly   = document.querySelector('#favorites-only');
const favoritesCount  = document.querySelector('#favorites-count');
const genreButtons    = document.querySelector('#genre-buttons');
const resultsCount    = document.querySelector('#results-count');
const movieGrid       = document.querySelector('#movie-grid');
const detailsPanel    = document.querySelector('#details-panel');

// ── 4. LOAD THE DATA ────────────────────────
const loadMovies = async () => {
    // Show the loading state and hide the retry button
    updateStatus('loading', 'Loading movies...');
    retryButton.classList.add('hidden');

    try {
        movies = await fetchMovies();

        updateStatus('success', `Loaded ${movies.length} movies.`);
        controls.classList.remove('hidden');

        buildGenreButtons();
        renderMovies();

    } catch (error) {
        console.error('Could not load movies:', error);
        updateStatus('error', 'Sorry, we could not load the movies. Check your connection and try again.');
        retryButton.classList.remove('hidden');
        controls.classList.add('hidden');
        movieGrid.innerHTML = '';
        resultsCount.textContent = '';
    }
};

// ── 5. GENRE BUTTONS (map) ──────────────────
const buildGenreButtons = () => {
    // map pulls out just the genre of every movie.
    // new Set(...) throws away duplicates, and [...] turns it back into an array.
    const genres = ['All', ...new Set(movies.map((movie) => movie.genre))];

    genreButtons.innerHTML = '';

    genres.forEach((genre) => {
        const button = document.createElement('button');
        button.className = 'genre-btn';
        button.textContent = genre;

        button.setAttribute('aria-pressed', String(genre === activeGenre));

        if (genre === activeGenre) {
            button.classList.add('active');
        }

        button.addEventListener('click', () => {
            activeGenre = genre;

            // Only one genre button is active at a time (same idea as Going / Can't make it)
            genreButtons.querySelectorAll('.genre-btn').forEach((btn) => {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            });
            button.classList.add('active');
            button.setAttribute('aria-pressed', 'true');

            renderMovies();
        });

        genreButtons.appendChild(button);
    });
};

// ── 6. FILTERING (filter) ───────────────────
const getFilteredMovies = () => {
    const searchText = searchInput.value.trim().toLowerCase();
    const minRating = Number(ratingSelect.value);   // .value is a string, so convert it

    return movies.filter((movie) => {
        const matchesGenre  = activeGenre === 'All' || movie.genre === activeGenre;
        const matchesSearch = movie.title.toLowerCase().includes(searchText) ||
                              movie.director.toLowerCase().includes(searchText) ||
                              movie.genre.toLowerCase().includes(searchText);
        const matchesRating = movie.rating >= minRating;
        const matchesFav    = !favoritesOnly.checked || favorites.has(movie.id);

        return matchesGenre && matchesSearch && matchesRating && matchesFav;
    });
};

// ── 7. DISPLAYING (map) ─────────────────────
// Builds the HTML for ONE card
const createCardHTML = (movie) => {
    const isFav = favorites.has(movie.id);

    return `
        <article class="movie-card">
            <div class="card-banner">
                <span>${movie.genre}</span>
                <span>${movie.year}</span>
            </div>
            <div class="card-body">
                <h3>${movie.title}</h3>
                <p class="card-meta">Directed by ${movie.director} · ${movie.runtime} min</p>
                <p class="card-rating">★ ${movie.rating.toFixed(1)} / 5</p>
            </div>
            <div class="card-actions">
                <button class="btn btn-outline details-btn" data-id="${movie.id}"
                        aria-label="Details for ${movie.title}">Details</button>
                <button class="btn btn-outline fav-btn ${isFav ? 'favorited' : ''}" data-id="${movie.id}"
                        aria-label="Save ${movie.title}" aria-pressed="${isFav}">
                    ${isFav ? '♥ Saved' : '♡ Save'}
                </button>
            </div>
        </article>
    `;
};

const renderMovies = () => {
    const results = getFilteredMovies();

    resultsCount.textContent = `${results.length} of ${movies.length} movies`;
    favoritesCount.textContent = favorites.size;

    if (results.length === 0) {
        movieGrid.innerHTML = '<p class="empty-message">No movies match your filters. Try loosening them.</p>';
        return;
    }

    // map turns every movie into a card; join glues the cards into one string
    movieGrid.innerHTML = results.map(createCardHTML).join('');
};

// ── 8. FAVORITES (classList.toggle) ─────────
const toggleFavorite = (id, button) => {
    if (favorites.has(id)) {
        favorites.delete(id);
    } else {
        favorites.add(id);
    }

    saveFavorites();

    const isFav = favorites.has(id);
    button.classList.toggle('favorited', isFav);
    button.setAttribute('aria-pressed', String(isFav));
    button.textContent = isFav ? '♥ Saved' : '♡ Save';
    favoritesCount.textContent = favorites.size;

    // If "Favorites only" is on, un-favoriting should remove the card right away.
    if (favoritesOnly.checked) {
        renderMovies();
    }
};

// ── 9. DETAILS VIEW (find) ──────────────────
const showDetails = (id, openerButton) => {
    detailsOpener = openerButton;

    // find returns ONE movie (or undefined), so check before using it
    const movie = movies.find((m) => m.id === id);

    if (!movie) {
        detailsPanel.innerHTML = '<p>Sorry, we could not find that movie.</p>';
        detailsPanel.classList.remove('hidden');
        return;
    }

    detailsPanel.innerHTML = `
        <h2>${movie.title} (${movie.year})</h2>
        <p>${movie.description}</p>
        <dl>
            <dt>Genre</dt><dd>${movie.genre}</dd>
            <dt>Director</dt><dd>${movie.director}</dd>
            <dt>Runtime</dt><dd>${movie.runtime} minutes</dd>
            <dt>Rating</dt><dd>★ ${movie.rating.toFixed(1)} / 5</dd>
        </dl>
        <button id="close-details" class="btn">Close</button>
    `;
    detailsPanel.classList.remove('hidden');

    document.querySelector('#close-details').addEventListener('click', () => {
        detailsPanel.classList.add('hidden');

        // Hand focus back to the button that opened the panel (if it still exists)
        if (detailsOpener && detailsOpener.isConnected) {
            detailsOpener.focus();
        }
    });

    // Move keyboard focus into the panel so screen-reader and keyboard users land on it
    detailsPanel.focus({ preventScroll: true });
    detailsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// ── 10. CLICKS ON CARDS (one listener for the whole grid) ─
movieGrid.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);   // dataset values are strings too

    if (button.classList.contains('details-btn')) {
        showDetails(id, button);
    } else if (button.classList.contains('fav-btn')) {
        toggleFavorite(id, button);
    }
});

// ── 11. LIVE UPDATES (input / change events) ─
searchInput.addEventListener('input', renderMovies);       // updates as you type
ratingSelect.addEventListener('change', renderMovies);
favoritesOnly.addEventListener('change', renderMovies);
retryButton.addEventListener('click', loadMovies);

// ── 12. START ───────────────────────────────
loadMovies();
