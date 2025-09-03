import { Router } from "express";
import { createCheckoutSession, myBooks } from "../controllers/paymentController.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();

// Stripe checkout session
router.post("/checkout", verifyToken, createCheckoutSession);

// Get all books the logged-in user has access to
router.get("/my-books", verifyToken, myBooks);

export default router;
