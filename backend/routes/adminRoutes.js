import express from 'express';
import { verifyAdmin } from '../middleware/auth.js';
import { getAllBookings, getAllShows, getDashboardData, isAdmin } from '../controllers/adminController.js';

const adminRouter = express.Router();

adminRouter.get('/is-admin', verifyAdmin, isAdmin);
adminRouter.get('/dashboard', verifyAdmin, getDashboardData);
adminRouter.get('/all-shows', verifyAdmin, getAllShows);
adminRouter.get('/all-bookings', verifyAdmin, getAllBookings);

export default adminRouter;