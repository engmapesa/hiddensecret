import { Router } from "express";
import { verifyAdmin } from "../middleware/auth.js";
import { upload } from "../utils/uploader.js";
import { listCourses, createCourse, updateCourse, deleteCourse } from "../controllers/courseController.js";

const router = Router();

router.get("/", listCourses);
router.post("/", verifyAdmin, upload.single("thumbnail"), createCourse);
router.put("/:id", verifyAdmin, upload.single("thumbnail"), updateCourse);
router.delete("/:id", verifyAdmin, deleteCourse);

export default router;
