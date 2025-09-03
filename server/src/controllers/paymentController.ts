import { Request, Response } from "express";
import prisma from "../prisma.js";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2025-08-27.basil" });

export const createCheckoutSession = async (req: Request, res: Response) => {
  const { bookId } = req.body;
  const userId = req.userId;

  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  try {
    const book = await prisma.books.findUnique({ where: { id: Number(bookId) } });
    if (!book) return res.status(404).json({ error: "Book not found" });
    if (book.category === "FREE") return res.status(400).json({ error: "Free book doesn't need payment" });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [{
        price_data: {
          currency: "usd",
          product_data: { name: book.title, description: `Access for book: ${book.title}` },
          unit_amount: Math.round(Number(book.price) * 100),
        },
        quantity: 1,
      }],
      success_url: `${process.env.FRONTEND_URL}/books/read/${book.id}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/books`,
      metadata: { userId: String(userId), bookId: String(bookId) },
    });

    res.json({ url: session.url });
  } catch (err: any) {
    console.error("Stripe checkout error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const myBooks = async (req: Request, res: Response) => {
  const userId = req.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  try {
    const owned = await prisma.user_books.findMany({
      where: { userId },
      include: { book: true },
    });

    const books = owned.map((o: { book: { id: any; title: any; author: any; price: any; category: string; cover_url: any; file_url: any; }; type: any; }) => ({
      id: o.book.id,
      title: o.book.title,
      author: o.book.author,
      price: Number(o.book.price),
      category: o.book.category.toLowerCase(),
      coverUrl: o.book.cover_url,
      fileUrl: o.book.file_url,
      accessType: o.type,
    }));

    res.json(books);
  } catch (err: any) {
    console.error("Failed to fetch user books:", err);
    res.status(500).json({ error: err.message });
  }
};
