import express from 'express';
export const Router = express.Router();
import { forgotPass, forgotPassChallenge, logIn, signUp, verify, verifyOTP, getUserData } from "../controllers/auth.js";
import { applyCoupon, checkOut, getOrderedCards, getImage, uploadImage } from '../controllers/product.js';
import { getAll, getOne, create, update, remove, getPublic, assignCardToProfile, unassignCardFromProfile } from '../controllers/profileController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { track, getOverview } from '../controllers/analyticsController.js';
import { submitLead, getOverview as getCrmOverview, getLeads, getLead, createLead, updateLead, deleteLead, addNote, deleteNote, addFollowUp, updateFollowUp, deleteFollowUp } from '../controllers/crmController.js';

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

Router.route('/crm/submit').post(submitLead);
Router.route('/crm/overview').post(verifyToken, getCrmOverview);
Router.route('/crm/leads').post(verifyToken, getLeads);
Router.route('/crm/lead/get').post(verifyToken, getLead);
Router.route('/crm/lead/create').post(verifyToken, createLead);
Router.route('/crm/lead/update').post(verifyToken, updateLead);
Router.route('/crm/lead/delete').post(verifyToken, deleteLead);
Router.route('/crm/lead/note').post(verifyToken, addNote);
Router.route('/crm/lead/note/delete').post(verifyToken, deleteNote);
Router.route('/crm/lead/followup').post(verifyToken, addFollowUp);
Router.route('/crm/lead/followup/update').post(verifyToken, updateFollowUp);
Router.route('/crm/lead/followup/delete').post(verifyToken, deleteFollowUp);