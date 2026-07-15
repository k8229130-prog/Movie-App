const API_KEY = "3150c9e32119a6393d52f16c7c869f70";
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";
const button = document.getElementById("searchBtn");
const favoritesBtn = document.getElementById("favoritesBtn");
const themeBtn = document.getElementById("themeBtn");
const movieContainer = document.getElementById("movieContainer");
const movieInput = document.getElementById("movieInput");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageNumber = document.getElementById("pageNumber");

let currentMode = "popular"; // popular أو search
let lastSearch = "";
let currentPage = 1; 
window.addEventListener("load", function () {
updatePageNumber();
    loadPopularMovies();
});
button.addEventListener("click", searchMovie);
favoritesBtn.addEventListener("click", showFavorites);
themeBtn.addEventListener("click",toggleTheme);
nextBtn.addEventListener("click", nextPage);
prevBtn.addEventListener("click", previousPage);
movieInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchMovie();
    }
});
function loadPopularMovies() {

    currentMode = "popular";

    const url = `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=ar-EG&page=${currentPage}`;

    movieContainer.innerHTML = "<h2>⏳ Loading...</h2>";

    fetch(url)
        .then(function (response) {

            if (!response.ok) {
                throw new Error("Network Error");
            }

            return response.json();

        })
        .then(function (data) {

            movieContainer.innerHTML = "";

            data.results.forEach(function (movie) {

                const poster = movie.poster_path
                    ? IMAGE_URL + movie.poster_path
                    : "https://via.placeholder.com/500x750?text=No+Image";

                movieContainer.innerHTML += `
                    <div class="movie-card" onclick="getMovieDetails('${movie.id}')">

                        <img src="${poster}" alt="${movie.title}">

                        <h2>${movie.title}</h2>

                        <p><strong>⭐ Rating:</strong> ${movie.vote_average}</p>

                        <p><strong>📅 Release:</strong> ${movie.release_date || "Unknown"}</p>

                    </div>
                `;
            });

        })
        .catch(function () {

            movieContainer.innerHTML = `
                <h2>❌ Failed to load movies.</h2>
            `;

        });

}
function searchMovie() {

    const movieName = movieInput.value.trim();

    if (movieName === "") {
        alert("Please enter a movie name");
        return;
    }

    currentMode = "search";
    lastSearch = movieName;
   if(currentMode!== "search"){
    currentPage = 1;}
    updatePageNumber();

    const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=ar-EG&query=${encodeURIComponent(movieName)}&page=${currentPage}`;

    movieContainer.innerHTML = "<h2>⏳ Loading...</h2>";

    fetch(url)
        .then(function (response) {

            if (!response.ok) {
                throw new Error("Network Error");
            }

            return response.json();

        })
        .then(function (data) {

            movieContainer.innerHTML = "";

            if (data.results.length === 0) {
                movieContainer.innerHTML = "<h2>❌ No movies found</h2>";
                return;
            }

            data.results.forEach(function (movie) {

                const poster = movie.poster_path
                    ? IMAGE_URL + movie.poster_path
                    : "https://via.placeholder.com/500x750?text=No+Image";

                movieContainer.innerHTML += `

                <div class="movie-card" onclick="getMovieDetails('${movie.id}')">

                    <img src="${poster}" alt="${movie.title}">

                    <h2>${movie.title}</h2>

                    <p>⭐ Rating: ${movie.vote_average}</p>

                    <p>📅 Release: ${movie.release_date || "Unknown"}</p>

                </div>

                `;

            });

        })
        .catch(function () {

            movieContainer.innerHTML =
                "<h2>❌ Failed to search movies</h2>";

        });

}
function loadSimilarMovies(movieId) {

    fetch(`${BASE_URL}/movie/${movieId}/similar?api_key=${API_KEY}&language=ar-EG&page=1`)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {

            if (data.results.length === 0) return;

            let html = `
                <h2 style="grid-column:1/-1; margin-top:40px;">
                    🎬 Similar Movies
                </h2>
            `;

            data.results.slice(0, 6).forEach(function (movie) {

                const poster = movie.poster_path
                    ? IMAGE_URL + movie.poster_path
                    : "https://via.placeholder.com/500x750?text=No+Image";

                html += `
                    <div class="movie-card" onclick="getMovieDetails('${movie.id}')">

                        <img src="${poster}" alt="${movie.title}">

                        <h2>${movie.title}</h2>

                        <p>⭐ ${movie.vote_average}</p>

                    </div>
                `;

            });

            movieContainer.innerHTML += html;

        });

}

function getMovieDetails(movieId) {

    const url = `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=ar-EG`;

    movieContainer.innerHTML = "<h2>Loading...</h2>";

    fetch(url)
        .then(function (response) {
            return response.json();
        })
        .then(function (movie) {

            const poster = movie.poster_path
                ? IMAGE_URL + movie.poster_path
                : "https://via.placeholder.com/500x750?text=No+Image";

           movieContainer.innerHTML = `

<div class="details-page">

<div class="movie-card">

    <img src="${poster}" alt="${movie.title}">

    <h2>${movie.title}</h2>

    <p><strong>📅 Release:</strong> ${movie.release_date || "Unknown"}</p>

    <p><strong>⭐ Rating:</strong> ${movie.vote_average}</p>

    <p><strong>🎭 Genre:</strong> ${movie.genres.map(g => g.name).join(", ")}</p>

    <p><strong>⏱️ Runtime:</strong> ${movie.runtime} min</p>

    <p>${movie.overview || "No description available."}</p>

    <button onclick="addToFavorites('${movie.id}')">
        ❤️ Add to Favorites
    </button>

    <br><br>

    <button onclick="watchTrailer('${movie.id}')">
        🎥 Watch Trailer
    </button>

    <br><br>

    <button onclick="goBack()">
        ⬅ Back
    </button>

</div>

</div>

`;

       loadSimilarMovies(movie.id);
        })

        .catch(function () {
            movieContainer.innerHTML = "<h2>❌ Failed to load movie details.</h2>";
        });

}

async function watchTrailer(movieId) {

    try {

        const response = await fetch(
            `${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}`
        );

        const data = await response.json();

        const trailer = data.results.find(video =>
            video.site === "YouTube" &&
            video.type === "Trailer"
        );

        if (trailer) {
            window.open(
                `https://www.youtube.com/watch?v=${trailer.key}`,
                "_blank"
            );
        } else {
            alert("Trailer not available.");
        }

    } catch (error) {
        alert("Error loading trailer.");
    }

}

function addToFavorites(imdbID) {

    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    if (!favorites.includes(imdbID)) {
        favorites.push(imdbID);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        alert("✅ Movie added to Favorites!");
    } else {
        alert("❤️ Movie is already in Favorites!");
    }

}
function showFavorites() {

    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    if (favorites.length === 0) {
        movieContainer.innerHTML = "<h2>No favorite movies yet ❤️</h2>";
        return;
    }

    movieContainer.innerHTML = "<h2>Loading...</h2>";

    let moviesHTML = "";

    Promise.all(
        favorites.map(function (id) {
            return fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`)
                .then(function (response) {
                    return response.json();
                });
        })
    )
    .then(function (movies) {

        moviesHTML = "";

        movies.forEach(function (movie) {

            moviesHTML += `
                <div class="movie-card" onclick="getMovieDetails('${movie.id}')">

    <img src="${IMAGE_URL + movie.poster_path}" alt="${movie.title}">

    <h2>${movie.title}</h2>

    <p><strong>📅 Release:</strong> ${movie.release_date}</p>

<button onclick="event.stopPropagation(); removeFromFavorites('${movie.id}')">
    🗑 Remove
</button>
</div>
            `;

        });

        movieContainer.innerHTML = moviesHTML;

    });

}
function removeFromFavorites(imdbID) {

    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    favorites = favorites.filter(function (id) {
        return id !== imdbID;
    });

    localStorage.setItem("favorites", JSON.stringify(favorites));

    showFavorites();

}
if (localStorage.getItem("theme") === "light") {

    document.body.classList.add("light-mode");

    themeBtn.innerHTML = "🌙 Dark Mode";

} else {

    themeBtn.innerHTML = "☀️ Light Mode";

}
function goBack() {

    if (currentMode === "popular") {
        loadPopularMovies();
    } else {
        searchMovie();
    }

}
function toggleTheme() {

    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {

        localStorage.setItem("theme", "light");

        themeBtn.innerHTML = "🌙 Dark Mode";

    } else {

        localStorage.setItem("theme", "dark");

        themeBtn.innerHTML = "☀️ Light Mode";

    }

}
function updatePageNumber() {
    pageNumber.innerHTML = `Page ${currentPage}`;
}
function nextPage() {

    currentPage++;
    updatePageNumber();

    if (currentMode === "popular") {
        loadPopularMovies();
    } else {
        searchMovie();
    }

}

function previousPage() {

    if (currentPage === 1) return;

    currentPage--;
    updatePageNumber();

    if (currentMode === "popular") {
        loadPopularMovies();
    } else {
        searchMovie();
    }

}