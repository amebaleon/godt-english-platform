import { z } from "zod";

export const inquirySchema = z.object({
  name: z.string().min(2).max(40),
  phone: z.string().min(8).max(30),
  grade: z.string().min(1).max(20),
  school: z.string().max(60).optional(),
  message: z.string().min(5).max(1000),
  website: z.string().max(0).optional(),
  startedAt: z.number().int().positive().optional(),
  turnstileToken: z.string().max(4096).optional()
});

export const submissionSchema = z.object({
  assignmentId: z.string().min(1),
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      selectedIndex: z.number().int().min(1).max(5).nullable()
    })
  )
});

export const shadowingSchema = z.object({
  questionId: z.string().min(1),
  script: z.string().min(3),
  recognizedText: z.string().min(1).max(1000)
});

export const blogPostSchema = z.object({
  title: z.string().min(2).max(120),
  slug: z
    .string()
    .min(0)
    .max(120)
    .regex(/^$|^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  excerpt: z.string().min(5).max(240),
  body: z.string().min(20).max(20000),
  status: z.enum(["draft", "published"]).default("draft"),
  visibility: z.enum(["public", "members"]).default("public")
});

export const assignmentCreateSchema = z.object({
  testId: z.string().uuid(),
  title: z.string().min(2).max(120),
  classId: z.string().uuid().optional(),
  studentId: z.string().uuid().optional(),
  dueAt: z.string().datetime().optional(),
  visibleFrom: z.string().datetime().optional(),
  mode: z.literal("listening").default("listening")
}).refine((value) => value.classId || value.studentId, {
  message: "classId or studentId is required"
});

export const adminBootstrapSchema = z.object({
  token: z.string().min(20),
  email: z.string().email(),
  password: z.string().min(10).max(128),
  name: z.string().min(2).max(40)
});

export const studentCreateSchema = z.object({
  password: z.string().min(8).max(128),
  name: z.string().min(2).max(40),
  username: z.string().min(2).max(40),
  phone: z.string().max(30).optional(),
  school: z.string().max(60).optional(),
  grade: z.string().max(20).optional()
});

export const studentUpdateSchema = z.object({
  password: z.string().min(8).max(128).optional(),
  name: z.string().min(2).max(40),
  username: z.string().min(2).max(40),
  phone: z.string().max(30).optional(),
  school: z.string().max(60).optional(),
  grade: z.string().max(20).optional(),
  status: z.enum(["active", "paused", "left", "test"]).default("active")
});

export const classSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(240).optional(),
  status: z.enum(["active", "paused", "closed"]).default("active")
});

export const loginSchema = z.object({
  identifier: z.string().min(2).max(80),
  password: z.string().min(1).max(128)
});
