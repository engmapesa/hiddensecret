import type { Request, Response } from "express";
import prisma from "../prisma.js";
import { filePublicUrl } from "../utils/uploader.js";

const CATEGORY_MAP: Record<string, string> = {
  free: "FREE",
  donation: "DONATION",
  borrow: "BORROW",
  full: "FULL_ACCESS",
};
const DEFAULT_CATEGORY = "FREE";

// Base URL for serving files
const BASE_URL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;

// Format a book record into API-friendly object
function formatBook(b: any) {
  return {
    id: b.id,
    title: b.title,
    author: b.author,
    price: Number(b.price),
    category: b.category.toLowerCase(),
    coverUrl: b.cover_url ? `${BASE_URL}${b.cover_url}` : "https://placehold.co/300x400?text=No+Image",
    fileUrl: b.file_url ? `${BASE_URL}${b.file_url}` : "",
    createdAt: b.created_at,
    updatedAt: b.updated_at,
  };
}

// Helper to safely extract uploaded file paths
function getFilePath(req: Request, name: "cover" | "file") {
  const files = (req as any).files;
  if (!files) return null;
  return files[name]?.[0]?.path || null;
}

// --- GET /books ---
export async function listBooks(_req: Request, res: Response) {
  try {
    const books = await prisma.books.findMany({ orderBy: { created_at: "desc" } });
    res.json(books.map(formatBook));
  } catch (err: any) {
    console.error("Failed to list books:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
}

// --- GET /books/:id ---
export async function getBookById(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const book = await prisma.books.findUnique({ where: { id } });
    if (!book) return res.status(404).json({ error: "Book not found" });

    res.json(formatBook(book));
  } catch (err: any) {
    console.error("Failed to get book by id:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
}


// --- POST /books ---
export async function createBook(req: Request, res: Response) {
  try {
    const { title, author, price, category } = req.body;
    if (!title || !author) {
      return res.status(400).json({ error: "Title and author are required" });
    }

    const cat = CATEGORY_MAP[category?.toLowerCase()] || DEFAULT_CATEGORY;
    const coverPath = getFilePath(req, "cover");
    const filePath = getFilePath(req, "file");

    if (cat === "FREE" && !filePath) {
      return res.status(400).json({ error: "Free books must include a file" });
    }

    const finalPrice = cat === "FREE" ? 0 : price != null ? Number(price) : 0;

    const book = await prisma.books.create({
      data: {
        title,
        author,
        price: finalPrice,
        category: cat,
        cover_url: coverPath ? filePublicUrl(coverPath) : null,
        file_url: filePath ? filePublicUrl(filePath) : null,
      },
    });

    res.status(201).json(formatBook(book));
  } catch (err: any) {
    console.error("Failed to create book:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
}

// --- PUT /books/:id ---
export async function updateBook(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const exists = await prisma.books.findUnique({ where: { id } });
    if (!exists) return res.status(404).json({ error: "Book not found" });

    const { title, author, price, category } = req.body;
    const coverPath = getFilePath(req, "cover");
    const filePath = getFilePath(req, "file");

    const cat = CATEGORY_MAP[category?.toLowerCase()] || exists.category;
    const finalPrice = cat === "FREE" ? 0 : price != null ? Number(price) : Number(exists.price);

    if (cat === "FREE" && !filePath && !exists.file_url) {
      return res.status(400).json({ error: "Free books must include a file" });
    }

    const book = await prisma.books.update({
      where: { id },
      data: {
        title: title ?? exists.title,
        author: author ?? exists.author,
        price: finalPrice,
        category: cat,
        cover_url: coverPath ? filePublicUrl(coverPath) : exists.cover_url,
        file_url: filePath ? filePublicUrl(filePath) : exists.file_url,
      },
    });

    res.json(formatBook(book));
  } catch (err: any) {
    console.error("Failed to update book:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
}

// --- DELETE /books/:id ---
export async function deleteBook(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const exists = await prisma.books.findUnique({ where: { id } });
    if (!exists) return res.status(404).json({ error: "Book not found" });

    await prisma.books.delete({ where: { id } });
    res.json({ ok: true });
  } catch (err: any) {
    console.error("Failed to delete book:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
}
