import axios from "axios"
import Movie from "../models/Movie.js";
import Show from "../models/Show.js";
import { inngest } from "../inngest/index.js";
import { Op } from "sequelize";

// API to get now playing movies from TMDB API
export const getNowPlayingMovies = async (req, res) => {
    try {
        const { data } = await axios.get(`https://api.themoviedb.org/3/movie/now_playing`, {
            headers: { Authorization: `Bearer ${process.env.TMDB_BEARER_ACCESS_TOKEN}` }
        })

        const movies = data.results;
        res.json({ success: true, movies: movies })
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

// API to add a new show to the database
export const addShow = async (req, res) => {
    try {
        const { movieId, showInput, showPrice } = req.body;

        let movie = await Movie.findByPk(movieId)

        if (!movie) {
            // Fetch movie details from TMDB API
            const [movieDetailsResponse, movieCreditsResponse] = await Promise.all([
                axios.get(`https://api.themoviedb.org/3/movie/${movieId}`, {
                    headers: { Authorization: `Bearer ${process.env.TMDB_BEARER_ACCESS_TOKEN}` }
                }),
                axios.get(`https://api.themoviedb.org/3/movie/${movieId}/credits`, {
                    headers: { Authorization: `Bearer ${process.env.TMDB_BEARER_ACCESS_TOKEN}` }
                })
            ]);

            const movieApiData = movieDetailsResponse.data;
            const movieCreditsData = movieCreditsResponse.data;

            const movieDetails = {
                id: movieId,
                title: movieApiData.title,
                overview: movieApiData.overview,
                poster_path: movieApiData.poster_path,
                backdrop_path: movieApiData.backdrop_path,
                genres: movieApiData.genres,
                casts: movieCreditsData.cast,
                release_date: movieApiData.release_date,
                original_language: movieApiData.original_language,
                tagline: movieApiData.tagline || "No tagline for this movie!!",
                vote_average: movieApiData.vote_average,
                runtime: movieApiData.runtime,
            }

            movie = await Movie.create(movieDetails);
        }

        const showsToCreate = [];
        showInput.forEach(show => {
            const showDate = show.date;
            show.time.forEach((time) => {
                const dateTimeString = `${showDate}T${time}`;
                showsToCreate.push({
                    movieId: movieId,
                    showDateTime : new Date(dateTimeString),
                    showPrice: showPrice,
                    occupiedSeats: {}
                })
            })
        });

        if(showsToCreate.length > 0) {
            await Show.bulkCreate(showsToCreate);
        }

        // Trigger Inngest event
        await inngest.send({
            name: "app/show.added",
            data: {
                movieTitle: movie.title,
                movieId: movie.id
            }
        })

        res.json({success: true, message: "Show Added Successfully"})
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

// API to get all shows from the database
export const getShows = async (req, res) => {
    try {
        const shows = await Show.findAll({
            where: { showDateTime: { [Op.gte]: new Date() } },
            include: [{ model: Movie, as: 'movie' }],
            order: [['showDateTime', 'ASC']]
        });

        // Filter unique Shows
        const uniqueMoviesMap = new Map();
        shows.forEach(show => {
            if (show.movie && show.movie.id) {
                uniqueMoviesMap.set(show.movie.id.toString(), show.movie);
            }
        });

        res.json({success: true, shows: Array.from(uniqueMoviesMap.values())})
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message})
    }
}

// API to get a single show from the database
export const getShow = async (req, res) => {
    try {
        const { movieId } = req.params;

        // Get all upcoming shows for the movie
        const shows = await Show.findAll({
            where: { movieId: movieId, showDateTime: { [Op.gte]: new Date() } }
        });

        const movie = await Movie.findByPk(movieId);
        const dateTime = {};

        shows.forEach((show) => {
            const date = show.showDateTime.toISOString().split("T")[0];
            if(!dateTime[date]) {
                dateTime[date] = []
            }
            dateTime[date].push({ time: show.showDateTime, showId: show.id, showPrice: show.showPrice })
        })

        res.json({success: true, movie, dateTime})
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message})
    }
}