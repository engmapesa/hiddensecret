import { Request, Response } from "express";
import prisma from "../prisma.js";

// GET /api/users
export const listUsers = async (_req: Request, res: Response) => {
  try {
    const users = await prisma.users.findMany({
      select: { id: true, name: true, email: true, role: true, created_at: true }
    });
    res.json(users);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
