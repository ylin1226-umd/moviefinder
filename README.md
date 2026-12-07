# moviefinder

A small web app that helps you pick something to watch without scrolling through an endless catalog. Search a collection of 20 movies, filter by genre and rating, save favorites, and see charts of the collection.

Built for INST 630 (Programming Human-Centered Interfaces), Fall 2026.
Author: Yi-Chen Lin

## Features

- **Browse page:** search by title, director or genre as you type; filter by genre and minimum rating; open a details panel for any movie.
- **Favorites:** save movies with the Save button and show only your favorites. Favorites are stored in the browser (`localStorage`), so they are still there after a refresh.
- **Insights page:** summary cards (total movies, average rating, highest rated) and two bar charts made with Chart.js.
- **Loading and error handling:** the app shows a loading message while the data loads, and a friendly error with a "Try again" button if loading fails.
- **Accessibility:** labeled form fields, keyboard operation, visible focus outlines, screen-reader labels on buttons and charts, and reduced-motion support.

## How to run

1. Download or clone this repository.
2. Open the folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server**.

The app must be opened through Live Server (or another local web server). If you double-click `index.html`, the browser blocks the JavaScript modules and the page will stay on "Loading movies...". The Insights charts load Chart.js from a CDN, so an internet connection is needed for the charts.

## Project structure

```
movie-finder/
├── index.html          Browse page (entry page)
├── pages/
│   ├── insights.html   Insights page
│   └── about.html      About page
├── css/
│   └── style.css       Styles for all pages
├── js/
│   ├── script.js       Browse page: filtering, cards, favorites, details
│   ├── insights.js     Insights page: stats and charts
│   ├── model.js        Loads the movie data (shared by both pages)
│   └── status.js       Loading / success / error box (shared)
└── data/
    └── movies.json     Sample data for 20 movies
```

## Technologies

- HTML, CSS (grid and flexbox) and JavaScript (ES modules)
- `fetch` with `async/await` and `try/catch` to load `movies.json`
- Array methods: `map`, `filter`, `find`, `forEach`, `reduce`
- `localStorage` to remember favorites
- [Chart.js](https://www.chartjs.org/) 3.9.1 for the charts

## Data note

The movie titles are real, but the ratings and descriptions are sample data written for this class project. They are not official scores.

## Known issues and next steps

- The collection is only 20 movies, mostly recent and English-language, so it is not a full picture of film.
- Favorites are saved per browser and do not sync between devices.
- Next steps: a larger and more varied data set, sorting options, and a way to add your own movies.

## Credits and AI acknowledgement

- Structure and techniques based on the INST 630 tutorials (RSVP card, array methods, fetch/async, library integration, MVC).
- Charts: Chart.js (MIT license).
- AI use: 
This project was built with help from generative AI.

- **Tool:** Claude.
- **What the AI did:** Claude wrote the first version of the HTML, CSS and
  JavaScript for the Browse, Insights and About pages, and the sample data in
  `movies.json`. In later rounds it added favorites saving with localStorage,
  the shared `model.js` and `status.js` files, accessibility changes (ARIA
  attributes, keyboard focus styles, text descriptions for the charts), and the
  `css/`, `js/`, `data/` and `pages/` folder structure. It also explained
  concepts such as `map`, `reduce`, `fetch` and model-view-controller.
- **What I did:** I chose the project idea and its features, asked for the
  changes above, and tested every page in Live Server and reviewed the code with the AI's explanations on how to debug.
- **Sample data:** The ratings and descriptions in `movies.json` were generated
  by the AI for this class project. They are not official scores.
