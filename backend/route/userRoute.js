import express from "express";

import { getUserBySearch } from "../routeControllers/userHandlerController.js";
import { protectRoute } from "../middleware/protectRoute.js";
import { getcurrentChatUser } from "../routeControllers/userHandlerController.js";

const router = express.Router();

router.get('/search', protectRoute, getUserBySearch)
router.get('/currentChatUser', protectRoute, getcurrentChatUser)

export default router;