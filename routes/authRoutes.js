import Router from "express";
import { signUp } from "../controllers/authContoller.js";

const router = Router();

router.route("/signup").post(signUp);

export default router;
