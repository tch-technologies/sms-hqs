import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { InsertAttendance, InsertAssessment, InsertAssessmentResult, InsertPayment } from "@shared/schema";

// === ATTENDANCE ===
export function useAttendance(batchId: number, date?: string) {
  return useQuery({
    queryKey: [api.attendance.list.path, batchId, date],
    queryFn: async () => {
      const params = new URLSearchParams({ batchId: batchId.toString() });
      if (date) params.append("date", date);
      
      const res = await fetch(`${api.attendance.list.path}?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch attendance");
      return api.attendance.list.responses[200].parse(await res.json());
    },
    enabled: !!batchId,
  });
}

export function useMarkAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertAttendance) => {
      const res = await fetch(api.attendance.mark.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to mark attendance");
      return api.attendance.mark.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.attendance.list.path] }),
  });
}

// === ASSESSMENTS ===
export function useAssessments(batchId?: number) {
  return useQuery({
    queryKey: [api.assessments.list.path, batchId],
    queryFn: async () => {
      const url = batchId 
        ? `${api.assessments.list.path}?batchId=${batchId}` 
        : api.assessments.list.path;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch assessments");
      return api.assessments.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateAssessment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertAssessment) => {
      const res = await fetch(api.assessments.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create assessment");
      return api.assessments.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.assessments.list.path] }),
  });
}

export function useRecordAssessmentResult() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertAssessmentResult) => {
      const res = await fetch(api.assessments.recordResult.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to record result");
      return api.assessments.recordResult.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.students.get.path] }), // Invalidate student details to see updated marks
  });
}

// === PAYMENTS ===
export function usePayments(studentId?: number) {
  return useQuery({
    queryKey: [api.payments.list.path, studentId],
    queryFn: async () => {
      const url = studentId 
        ? `${api.payments.list.path}?studentId=${studentId}` 
        : api.payments.list.path;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch payments");
      return api.payments.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertPayment) => {
      const res = await fetch(api.payments.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create payment");
      return api.payments.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.payments.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.stats.path] }); // Revenue stats update
    },
  });
}

// === DASHBOARD ===
export function useDashboardStats() {
  return useQuery({
    queryKey: [api.dashboard.stats.path],
    queryFn: async () => {
      const res = await fetch(api.dashboard.stats.path);
      if (!res.ok) throw new Error("Failed to fetch dashboard stats");
      return api.dashboard.stats.responses[200].parse(await res.json());
    },
  });
}
