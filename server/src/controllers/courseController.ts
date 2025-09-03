import type { Request, Response } from "express";
import prisma from "../prisma.js";
import { filePublicUrl } from "../utils/uploader.js";

// GET /courses
export async function listCourses(_: Request, res: Response) {
  try {
    const courses = await prisma.courses.findMany({
      orderBy: { created_at: "desc" },
    });

    const formattedCourses = courses.map((c: { id: any; title: any; instructor: any; description: any; duration_min: any; thumbnail_url: any; created_at: any; updated_at: any; }) => ({
      id: c.id,
      title: c.title,
      instructor: c.instructor,
      description: c.description,
      durationMin: c.duration_min ?? 0,
      thumbnailUrl: c.thumbnail_url ?? "",
      createdAt: c.created_at,
      updatedAt: c.updated_at,
    }));

    res.json(formattedCourses);
  } catch (err) {
    console.error("Failed to list courses:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

// POST /courses
export async function createCourse(req: Request, res: Response) {
  try {
    const { title, instructor, description, durationMin } = req.body;
    if (!title || !instructor || !description) {
      return res
        .status(400)
        .json({ error: "title, instructor, description required" });
    }

    const thumbPath = (req as any).file?.path;

    const course = await prisma.courses.create({
      data: {
        title,
        instructor,
        description,
        duration_min: durationMin ? Number(durationMin) : 0,
        thumbnail_url: thumbPath ? filePublicUrl(thumbPath) : null,
      },
    });

    res.status(201).json({
      id: course.id,
      title: course.title,
      instructor: course.instructor,
      description: course.description,
      durationMin: course.duration_min ?? 0,
      thumbnailUrl: course.thumbnail_url ?? "",
      createdAt: course.created_at,
      updatedAt: course.updated_at,
    });
  } catch (err) {
    console.error("Failed to create course:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

// PUT /courses/:id
export async function updateCourse(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const exists = await prisma.courses.findUnique({ where: { id } });
    if (!exists) return res.status(404).json({ error: "Course not found" });

    const { title, instructor, description, durationMin } = req.body;
    const thumbPath = (req as any).file?.path;

    const course = await prisma.courses.update({
      where: { id },
      data: {
        title: title ?? exists.title,
        instructor: instructor ?? exists.instructor,
        description: description ?? exists.description,
        duration_min:
          durationMin !== undefined ? Number(durationMin) : exists.duration_min,
        thumbnail_url: thumbPath
          ? filePublicUrl(thumbPath)
          : exists.thumbnail_url,
      },
    });

    res.json({
      id: course.id,
      title: course.title,
      instructor: course.instructor,
      description: course.description,
      durationMin: course.duration_min ?? 0,
      thumbnailUrl: course.thumbnail_url ?? "",
      createdAt: course.created_at,
      updatedAt: course.updated_at,
    });
  } catch (err) {
    console.error("Failed to update course:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

// DELETE /courses/:id
export async function deleteCourse(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const exists = await prisma.courses.findUnique({ where: { id } });
    if (!exists) return res.status(404).json({ error: "Course not found" });

    await prisma.courses.delete({ where: { id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete course:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}
