import { Router } from "express";
import { listUsers } from "../controllers/userController.js";

export const router = Router();

router.get("/", listUsers);

export default router;
