import { Router } from "express";
import { upload } from "../utils/uploader.js";
import {
  getBookById,
  listBooks,
  createBook,
  updateBook,
  deleteBook,
} from "../controllers/bookController.js";

const router = Router();

// ✅ Get all books
router.get("/", listBooks);

// ✅ Get book by ID
router.get("/:id", getBookById);

// ✅ Create a new book (with optional cover & file)
router.post(
  "/",
  upload.fields([
    { name: "cover", maxCount: 1 },
    { name: "file", maxCount: 1 },
  ]),
  createBook
);

// ✅ Update a book
router.put(
  "/:id",
  upload.fields([
    { name: "cover", maxCount: 1 },
    { name: "file", maxCount: 1 },
  ]),
  updateBook
);

// ✅ Delete a book
router.delete("/:id", deleteBook);

export default router;
