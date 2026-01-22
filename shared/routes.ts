import { z } from 'zod';
import { 
  insertCitySchema, insertProgramSchema, insertBatchSchema, 
  insertStudentSchema, insertAttendanceSchema, insertAssessmentSchema, 
  insertAssessmentResultSchema, insertPaymentSchema,
  cities, programs, batches, students, attendance, assessments, assessmentResults, payments 
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  conflict: z.object({
    message: z.string(),
  }),
};

export const api = {
  // === MASTER DATA ===
  cities: {
    list: {
      method: 'GET' as const,
      path: '/api/cities',
      responses: {
        200: z.array(z.custom<typeof cities.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/cities',
      input: insertCitySchema,
      responses: {
        201: z.custom<typeof cities.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  programs: {
    list: {
      method: 'GET' as const,
      path: '/api/programs',
      responses: {
        200: z.array(z.custom<typeof programs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/programs',
      input: insertProgramSchema,
      responses: {
        201: z.custom<typeof programs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  batches: {
    list: {
      method: 'GET' as const,
      path: '/api/batches',
      input: z.object({
        programId: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof batches.$inferSelect & { program: typeof programs.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/batches',
      input: insertBatchSchema,
      responses: {
        201: z.custom<typeof batches.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },

  // === STUDENTS ===
  students: {
    list: {
      method: 'GET' as const,
      path: '/api/students',
      input: z.object({
        batchId: z.coerce.number().optional(),
        programId: z.coerce.number().optional(),
        status: z.enum(['active', 'completed', 'dropped']).optional(),
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof students.$inferSelect & { batch: typeof batches.$inferSelect, program: typeof programs.$inferSelect }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/students/:id',
      responses: {
        200: z.custom<typeof students.$inferSelect & { 
          batch: typeof batches.$inferSelect, 
          program: typeof programs.$inferSelect,
          city: typeof cities.$inferSelect | null,
          payments: typeof payments.$inferSelect[],
          attendance: typeof attendance.$inferSelect[],
          assessmentResults: (typeof assessmentResults.$inferSelect & { assessment: typeof assessments.$inferSelect })[]
        }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/students',
      input: insertStudentSchema,
      responses: {
        201: z.custom<typeof students.$inferSelect>(),
        400: errorSchemas.validation,
        409: errorSchemas.conflict,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/students/:id',
      input: insertStudentSchema.partial(),
      responses: {
        200: z.custom<typeof students.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },

  // === ATTENDANCE ===
  attendance: {
    mark: {
      method: 'POST' as const,
      path: '/api/attendance',
      input: insertAttendanceSchema,
      responses: {
        201: z.custom<typeof attendance.$inferSelect>(),
        400: errorSchemas.validation,
        409: errorSchemas.conflict,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/attendance',
      input: z.object({
        batchId: z.coerce.number(),
        date: z.string().optional(), // YYYY-MM-DD
      }),
      responses: {
        200: z.array(z.custom<typeof attendance.$inferSelect & { student: typeof students.$inferSelect }>()),
      },
    },
  },

  // === ASSESSMENTS ===
  assessments: {
    list: {
      method: 'GET' as const,
      path: '/api/assessments',
      input: z.object({
        batchId: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof assessments.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/assessments',
      input: insertAssessmentSchema,
      responses: {
        201: z.custom<typeof assessments.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    recordResult: {
      method: 'POST' as const,
      path: '/api/assessment-results',
      input: insertAssessmentResultSchema,
      responses: {
        201: z.custom<typeof assessmentResults.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },

  // === PAYMENTS ===
  payments: {
    list: {
      method: 'GET' as const,
      path: '/api/payments',
      input: z.object({
        studentId: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof payments.$inferSelect & { student: typeof students.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/payments',
      input: insertPaymentSchema,
      responses: {
        201: z.custom<typeof payments.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },

  // === DASHBOARD ===
  dashboard: {
    stats: {
      method: 'GET' as const,
      path: '/api/dashboard/stats',
      responses: {
        200: z.object({
          totalStudents: z.number(),
          activeStudents: z.number(),
          totalRevenue: z.number(),
          averageAttendance: z.number(),
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
