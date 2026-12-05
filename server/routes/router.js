import express from 'express';
export const Router = express.Router();
import { forgotPass, forgotPassChallenge, logIn, signUp, verify, verifyOTP, getUserData } from "../controllers/auth.js";
import { applyCoupon, checkOut, getOrderedCards, getImage, uploadImage } from '../controllers/product.js';
import { getAll, getOne, create, update, remove, getPublic, assignCardToProfile, unassignCardFromProfile } from '../controllers/profileController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { track, getOverview } from '../controllers/analyticsController.js';

Router.route('/').get(async (req, res) => {
    return res.send("Are you lost, fella?");
});

Router.route('/auth/register').post(signUp);
Router.route('/auth/login').post(logIn);
Router.route('/auth/verify').post(verify);
Router.route('/auth/challenge-forgot-password').post(forgotPassChallenge);
Router.route('/auth/verifyOTP').post(verifyOTP);
Router.route('/auth/forgotPass').post(forgotPass);
Router.route('/images/uploadImage').post(uploadImage);
Router.route('/images/:fileId').get(getImage)
Router.route('/dicount/coupon').post(applyCoupon);
Router.route('/checkout').post(checkOut)
Router.route('/cards/getOrdered').get(verifyToken, getOrderedCards);
Router.route('/user/getData').get(verifyToken, getUserData);

Router.route('/profiles/getAll').post(verifyToken, getAll);
Router.route('/profiles/get').post(verifyToken, getOne);
Router.route('/profiles/create').post(verifyToken, create);
Router.route('/profiles/update').post(verifyToken, update);
Router.route('/profiles/delete').post(verifyToken, remove);
Router.route('/profiles/public/:link').get(getPublic);
Router.route('/profiles/assignCard').post(verifyToken, assignCardToProfile)
Router.route('/profiles/unassignCard').post(verifyToken, unassignCardFromProfile)

Router.route('/analytics/track').post(track);
Router.route('/analytics/overview').post(verifyToken, getOverview);