import { mysqlTable, serial, varchar, decimal, date, int, unique, boolean, text } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === MASTER TABLES ===

// Cities
export const cities = mysqlTable("cities", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }),
});

// Programs
export const programs = mysqlTable("programs", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  duration: varchar("duration", { length: 50 }).notNull(), // e.g. "6 months"
  baseFee: decimal("base_fee", { precision: 10, scale: 2 }).notNull(),
});

// Batches
export const batches = mysqlTable("batches", {
  id: serial("id").primaryKey(),
  programId: int("program_id").notNull().references(() => programs.id),
  name: varchar("name", { length: 100 }).notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  capacity: int("capacity").notNull(),
});

// === CORE ENTITIES ===

// Students
export const students = mysqlTable("students", {
  id: serial("id").primaryKey(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  cityId: int("city_id").references(() => cities.id),
  programId: int("program_id").notNull().references(() => programs.id),
  batchId: int("batch_id").notNull().references(() => batches.id),
  status: varchar("status", { length: 20 }).notNull().default('active'), // active, completed, dropped
  joinDate: date("join_date").notNull(),
  totalFeeAgreed: decimal("total_fee_agreed", { precision: 10, scale: 2 }).notNull(),
});

// Attendance
export const attendance = mysqlTable("attendance", {
  id: serial("id").primaryKey(),
  studentId: int("student_id").notNull().references(() => students.id),
  batchId: int("batch_id").notNull().references(() => batches.id),
  date: date("date").notNull(),
  present: boolean("present").notNull().default(false),
}, (t) => ({
  unq: unique().on(t.studentId, t.batchId, t.date),
}));

// Assessments
export const assessments = mysqlTable("assessments", {
  id: serial("id").primaryKey(),
  batchId: int("batch_id").notNull().references(() => batches.id),
  title: varchar("title", { length: 255 }).notNull(),
  date: date("date").notNull(),
  maxMarks: int("max_marks").notNull(),
});

// Student Assessment Results
export const assessmentResults = mysqlTable("assessment_results", {
  id: serial("id").primaryKey(),
  assessmentId: int("assessment_id").notNull().references(() => assessments.id),
  studentId: int("student_id").notNull().references(() => students.id),
  marks: int("marks").notNull(),
});

// Payments
export const payments = mysqlTable("payments", {
  id: serial("id").primaryKey(),
  studentId: int("student_id").notNull().references(() => students.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentDate: date("payment_date").notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(), // cash, online, cheque
  remarks: text("remarks"),
});

// === RELATIONS ===

export const programsRelations = relations(programs, ({ many }) => ({
  batches: many(batches),
}));

export const batchesRelations = relations(batches, ({ one, many }) => ({
  program: one(programs, { fields: [batches.programId], references: [programs.id] }),
  students: many(students),
  assessments: many(assessments),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  city: one(cities, { fields: [students.cityId], references: [cities.id] }),
  program: one(programs, { fields: [students.programId], references: [programs.id] }),
  batch: one(batches, { fields: [students.batchId], references: [batches.id] }),
  attendance: many(attendance),
  assessmentResults: many(assessmentResults),
  payments: many(payments),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  student: one(students, { fields: [attendance.studentId], references: [students.id] }),
  batch: one(batches, { fields: [attendance.batchId], references: [batches.id] }),
}));

export const assessmentsRelations = relations(assessments, ({ one, many }) => ({
  batch: one(batches, { fields: [assessments.batchId], references: [batches.id] }),
  results: many(assessmentResults),
}));

export const assessmentResultsRelations = relations(assessmentResults, ({ one }) => ({
  assessment: one(assessments, { fields: [assessmentResults.assessmentId], references: [assessments.id] }),
  student: one(students, { fields: [assessmentResults.studentId], references: [students.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  student: one(students, { fields: [payments.studentId], references: [students.id] }),
}));

// === ZOD SCHEMAS ===

export const insertCitySchema = createInsertSchema(cities).omit({ id: true });
export const insertProgramSchema = createInsertSchema(programs).omit({ id: true });
export const insertBatchSchema = createInsertSchema(batches).omit({ id: true });
export const insertStudentSchema = createInsertSchema(students).omit({ id: true });
export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true });
export const insertAssessmentSchema = createInsertSchema(assessments).omit({ id: true });
export const insertAssessmentResultSchema = createInsertSchema(assessmentResults).omit({ id: true });
export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true });

// === EXPORTED TYPES ===

export type City = typeof cities.$inferSelect;
export type InsertCity = z.infer<typeof insertCitySchema>;

export type Program = typeof programs.$inferSelect;
export type InsertProgram = z.infer<typeof insertProgramSchema>;

export type Batch = typeof batches.$inferSelect;
export type InsertBatch = z.infer<typeof insertBatchSchema>;

export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;

export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;

export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;

export type AssessmentResult = typeof assessmentResults.$inferSelect;
export type InsertAssessmentResult = z.infer<typeof insertAssessmentResultSchema>;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
