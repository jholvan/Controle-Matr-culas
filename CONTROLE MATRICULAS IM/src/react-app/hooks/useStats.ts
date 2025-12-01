import { useState, useEffect } from "react";

interface Stats {
  count: number;
  total: number;
}

export function useStats(month?: string, year?: string) {
  const [stats, setStats] = useState<Stats>({ count: 0, total: 0 });

  useEffect(() => {
    fetchStats();
  }, [month, year]);

  const fetchStats = async () => {
    try {
      const params = new URLSearchParams();
      if (month) params.append("month", month);
      if (year) params.append("year", year);

      const response = await fetch(`/api/enrollments/stats?${params}`);
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error("Erro ao carregar estatísticas:", err);
    }
  };

  return stats;
}
