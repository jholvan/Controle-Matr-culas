import { useState, useEffect } from "react";
import { Enrollment } from "@/shared/types";

interface Filters {
  month: string;
  salesperson: string;
  course: string;
  search: string;
  startDate: string;
  endDate: string;
}

export function useEnrollments(filters: Filters) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEnrollments();
  }, [filters]);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (filters.month) params.append("month", filters.month);
      if (filters.salesperson) params.append("salesperson", filters.salesperson);
      if (filters.course) params.append("course", filters.course);
      if (filters.search) params.append("search", filters.search);
      if (filters.startDate) params.append("startDate", filters.startDate);
      if (filters.endDate) params.append("endDate", filters.endDate);

      const response = await fetch(`/api/enrollments?${params}`);
      const data = await response.json();
      setEnrollments(data);
      setError(null);
    } catch (err) {
      setError("Erro ao carregar matrículas");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createEnrollment = async (enrollment: Omit<Enrollment, "id">) => {
    const response = await fetch("/api/enrollments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enrollment),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Erro ao criar matrícula");
    }
    
    await fetchEnrollments();
  };

  const updateEnrollment = async (id: number, enrollment: Partial<Enrollment>) => {
    const response = await fetch(`/api/enrollments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enrollment),
    });
    
    if (!response.ok) {
      throw new Error("Erro ao atualizar matrícula");
    }
    
    await fetchEnrollments();
  };

  const deleteEnrollment = async (id: number) => {
    const response = await fetch(`/api/enrollments/${id}`, {
      method: "DELETE",
    });
    
    if (!response.ok) {
      throw new Error("Erro ao excluir matrícula");
    }
    
    await fetchEnrollments();
  };

  return {
    enrollments,
    loading,
    error,
    createEnrollment,
    updateEnrollment,
    deleteEnrollment,
    refresh: fetchEnrollments,
  };
}
