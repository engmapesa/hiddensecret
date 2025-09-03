import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prisma.js";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";

// Register normal user
export const registerUser = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  try {
    const existing = await prisma.users.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    await prisma.users.create({
      data: { name, email, password: hashed, role: "user" }, // ✅ works after migrate + generate
    });

    res.status(201).json({ message: "User registered successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// Register admin (seeding/protected)
export const registerAdmin = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  try {
    const existing = await prisma.users.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: "Admin already exists" });

    const hashed = await bcrypt.hash(password, 10);
    await prisma.users.create({
      data: { name, email, password: hashed, role: "admin" }, // ✅ admin role
    });

    res.status(201).json({ message: "Admin registered successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// Login for both admins & users
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.users.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "1d" });
    return res.json({ token, role: user.role });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// Current profile
export const me = async (req: Request, res: Response) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.userId },
      select: { id: true, name: true, email: true, role: true },
    });
    return res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
