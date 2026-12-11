// ============================================
// MODEL: loads the movie data.
// Both pages (Browse and Insights) share this one function.
// ============================================

export const fetchMovies = async () => {
    // Find movies.json relative to THIS file (model.js), so it works from any page folder
    const dataUrl = new URL('../data/movies.json', import.meta.url);
    const response = await fetch(dataUrl);

    // fetch() only fails on network problems. A 404 still "succeeds",
    // so we check response.ok ourselves and throw to reach catch.
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const movies = await response.json();

    // An empty or malformed file counts as a failure too, so the page shows its error message
    if (!Array.isArray(movies) || movies.length === 0) {
        throw new Error('The movie list is empty.');
    }

    return movies;
};
