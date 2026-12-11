// ============================================
// MOVIE FINDER - Insights page
// Skills used: fetch + try/catch (Tutorial 6),
// forEach / map (Tutorial 5), Chart.js library pattern (Tutorial 8)
// ============================================

import { fetchMovies } from './model.js';
import { updateStatus } from './status.js';

let movies = [];
let genreChart = null;
let ratingChart = null;

const retryButton   = document.querySelector('#retry-button');
const content       = document.querySelector('#insights-content');
const chartError    = document.querySelector('#chart-error');

// ── Load the data ───────────────────────────
const loadMovies = async () => {
    updateStatus('loading', 'Loading movies...');
    retryButton.classList.add('hidden');

    try {
        movies = await fetchMovies();

        updateStatus('success', `Loaded ${movies.length} movies.`);
        content.classList.remove('hidden');

        showStats();
        drawCharts();

    } catch (error) {
        console.error('Could not load movies:', error);
        updateStatus('error', 'Sorry, we could not load the movies. Check your connection and try again.');
        retryButton.classList.remove('hidden');
        content.classList.add('hidden');
    }
};

// ── Stat cards (plain JavaScript, no library needed) ──
const showStats = () => {
    const statTotal   = document.querySelector('#stat-total');
    const statAverage = document.querySelector('#stat-average');
    const statTop     = document.querySelector('#stat-top');

    // Guard: with no movies there is nothing to add up
    if (movies.length === 0) {
        statTotal.textContent = 0;
        statAverage.textContent = '-';
        statTop.textContent = '-';
        return;
    }

    // reduce boils the whole array down to ONE value
    const totalRating = movies.reduce((sum, movie) => sum + movie.rating, 0);
    const topMovie = movies.reduce((best, movie) => (movie.rating > best.rating ? movie : best));

    statTotal.textContent = movies.length;
    statAverage.textContent = (totalRating / movies.length).toFixed(2);
    statTop.textContent = topMovie.title;
};

// ── Charts: check -> process -> initialize -> handle errors ──
const drawCharts = () => {
    // Step 2: check the library actually loaded
    if (typeof Chart === 'undefined') {
        chartError.classList.remove('hidden');
        console.error('Chart.js did not load.');
        return;
    }

    chartError.classList.add('hidden');

    try {
        // Step 3: process the data into labels + numbers
        const genreCounts = movies.reduce((counts, movie) => {
            counts[movie.genre] = (counts[movie.genre] || 0) + 1;
            return counts;
        }, {});

        const genreLabels = Object.keys(genreCounts);
        const genreData   = Object.values(genreCounts);

        const titleLabels  = movies.map((movie) => movie.title);
        const ratingValues = movies.map((movie) => movie.rating);

        // Describe each chart in words for screen readers
        const genreCanvas  = document.querySelector('#genre-chart');
        const ratingCanvas = document.querySelector('#rating-chart');

        genreCanvas.setAttribute(
            'aria-label',
            'Bar chart of movies per genre: ' +
                genreLabels.map((genre, i) => `${genre} ${genreData[i]}`).join(', ')
        );
        ratingCanvas.setAttribute(
            'aria-label',
            'Bar chart of ratings out of 5: ' +
                titleLabels.map((title, i) => `${title} ${ratingValues[i]}`).join(', ')
        );

        // Destroy old charts so retrying never stacks two on one canvas
        if (genreChart)  { genreChart.destroy();  genreChart = null; }
        if (ratingChart) { ratingChart.destroy(); ratingChart = null; }

        // Step 4: initialize the charts
        genreChart = new Chart(genreCanvas, {
            type: 'bar',
            data: {
                labels: genreLabels,
                datasets: [{
                    label: 'Number of movies',
                    data: genreData,
                    backgroundColor: 'rgba(179, 32, 42, 0.7)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 }, title: { display: true, text: 'Movies' } }
                }
            }
        });

        ratingChart = new Chart(ratingCanvas, {
            type: 'bar',
            data: {
                labels: titleLabels,
                datasets: [{
                    label: 'Rating (out of 5)',
                    data: ratingValues,
                    backgroundColor: 'rgba(224, 165, 38, 0.8)'
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { min: 0, max: 5, title: { display: true, text: 'Rating (out of 5)' } }
                }
            }
        });

    } catch (error) {
        // Step 5: graceful fallback if anything goes wrong
        console.error('Chart creation failed:', error);
        chartError.classList.remove('hidden');
    }
};

retryButton.addEventListener('click', loadMovies);

loadMovies();
