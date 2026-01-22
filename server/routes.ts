import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // === MASTER DATA ===
  app.get(api.cities.list.path, async (_req, res) => {
    const cities = await storage.getCities();
    res.json(cities);
  });

  app.post(api.cities.create.path, async (req, res) => {
    try {
      const input = api.cities.create.input.parse(req.body);
      const city = await storage.createCity(input);
      res.status(201).json(city);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.programs.list.path, async (_req, res) => {
    const programs = await storage.getPrograms();
    res.json(programs);
  });

  app.post(api.programs.create.path, async (req, res) => {
    try {
      const input = api.programs.create.input.parse(req.body);
      const program = await storage.createProgram(input);
      res.status(201).json(program);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.batches.list.path, async (req, res) => {
    const programId = req.query.programId ? Number(req.query.programId) : undefined;
    const batches = await storage.getBatches(programId);
    res.json(batches);
  });

  app.post(api.batches.create.path, async (req, res) => {
    try {
      const input = api.batches.create.input.parse(req.body);
      const batch = await storage.createBatch(input);
      res.status(201).json(batch);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === STUDENTS ===
  app.get(api.students.list.path, async (req, res) => {
    const filters = {
      batchId: req.query.batchId ? Number(req.query.batchId) : undefined,
      programId: req.query.programId ? Number(req.query.programId) : undefined,
      status: req.query.status as string | undefined,
      search: req.query.search as string | undefined
    };
    const students = await storage.getStudents(filters);
    res.json(students);
  });

  app.get(api.students.get.path, async (req, res) => {
    const student = await storage.getStudent(Number(req.params.id));
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    
    // Fetch related data
    const payments = await storage.getPayments(student.id);
    const attendance = await storage.getStudentAttendance(student.id);
    const assessmentResults = await storage.getStudentResults(student.id);

    res.json({
      ...student,
      payments,
      attendance,
      assessmentResults
    });
  });

  app.post(api.students.create.path, async (req, res) => {
    try {
      const input = api.students.create.input.parse(req.body);
      const student = await storage.createStudent(input);
      res.status(201).json(student);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      // Handle MySQL duplicate entry error
      // @ts-ignore
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: "Email already exists" });
      }
      throw err;
    }
  });

  app.put(api.students.update.path, async (req, res) => {
    try {
      const input = api.students.update.input.parse(req.body);
      const student = await storage.updateStudent(Number(req.params.id), input);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      res.json(student);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === ATTENDANCE ===
  app.post(api.attendance.mark.path, async (req, res) => {
    try {
      const input = api.attendance.mark.input.parse(req.body);
      const attendance = await storage.markAttendance(input);
      res.status(201).json(attendance);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      // @ts-ignore
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: "Attendance already marked for this student on this date" });
      }
      throw err;
    }
  });

  app.get(api.attendance.list.path, async (req, res) => {
    const batchId = Number(req.query.batchId);
    if (!batchId) return res.status(400).json({ message: "batchId required" });
    
    const attendance = await storage.getAttendance(batchId, req.query.date as string);
    res.json(attendance);
  });

  // === ASSESSMENTS ===
  app.get(api.assessments.list.path, async (req, res) => {
    const batchId = req.query.batchId ? Number(req.query.batchId) : undefined;
    const assessments = await storage.getAssessments(batchId);
    res.json(assessments);
  });

  app.post(api.assessments.create.path, async (req, res) => {
    try {
      const input = api.assessments.create.input.parse(req.body);
      const assessment = await storage.createAssessment(input);
      res.status(201).json(assessment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post(api.assessments.recordResult.path, async (req, res) => {
    try {
      const input = api.assessments.recordResult.input.parse(req.body);
      const result = await storage.recordAssessmentResult(input);
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === PAYMENTS ===
  app.get(api.payments.list.path, async (req, res) => {
    const studentId = req.query.studentId ? Number(req.query.studentId) : undefined;
    const payments = await storage.getPayments(studentId);
    res.json(payments);
  });

  app.post(api.payments.create.path, async (req, res) => {
    try {
      const input = api.payments.create.input.parse(req.body);
      const payment = await storage.createPayment(input);
      res.status(201).json(payment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === DASHBOARD ===
  app.get(api.dashboard.stats.path, async (_req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  return httpServer;
}
