import express from 'express'
import { login, logout, updateUserPlan } from '../controllers/auth.controller.js';
const router = express.Router();

router.post("/login" , login)
router.get("/logout" , logout)
router.post("/update-plan" , updateUserPlan)

export default router;