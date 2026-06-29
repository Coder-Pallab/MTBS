import express from 'express';
import { addShow, getNowPlayingMovies, getShow, getShows } from '../controllers/showController.js';
import { verifyAdmin } from '../middleware/auth.js';

const showRouter = express.Router();

showRouter.get('/now-playing', verifyAdmin, getNowPlayingMovies);
showRouter.post('/add', verifyAdmin, addShow);
showRouter.get('/all', getShows);
showRouter.get('/:movieId', getShow)

export default showRouter;