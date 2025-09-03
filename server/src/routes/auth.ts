import { Router } from "express";
import { login, registerUser, registerAdmin, me } from "../controllers/authController.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";

const router = Router();

// Public routes
router.post("/register", registerUser);
router.post("/register-admin", registerAdmin); // for seeding/admin creation
router.post("/login", login);

// Protected route
router.get("/me", verifyToken, me);

// Example admin-only route
router.get("/admin-only", verifyAdmin, (req, res) => {
  res.json({ message: "Welcome, Admin!" });
});

export default router;
