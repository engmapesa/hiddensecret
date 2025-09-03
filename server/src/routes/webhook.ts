import express, { Router, Request, Response } from "express";
import Stripe from "stripe";
import prisma from "../prisma.js";

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2025-08-27.basil" });

router.post(
  "/stripe",
  express.raw({ type: "application/json" }),
  async (req: Request, res: Response) => {
    const sig = req.headers["stripe-signature"];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

    if (!sig) return res.status(400).send("Missing Stripe signature");

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error("Stripe webhook error:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = Number(session.metadata?.userId || 0);
      const bookId = Number(session.metadata?.bookId || 0);

      if (userId && bookId) {
        try {
          await prisma.user_books.upsert({
            where: { userId_bookId: { userId, bookId } },
            update: { type: "PAID" },
            create: { userId, bookId, type: "PAID" },
          });
          console.log(`✅ Access granted to User ${userId} for Book ${bookId}`);
        } catch (dbErr) {
          console.error("DB error on webhook:", dbErr);
        }
      } else {
        console.warn("Webhook missing metadata:", session.metadata);
      }
    }

    res.json({ received: true });
  }
);

export default router;
