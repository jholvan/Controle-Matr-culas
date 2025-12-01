import { useState, useEffect } from "react";

interface FilterOptions {
  salespeople: string[];
  courses: string[];
}

export function useFilters() {
  const [options, setOptions] = useState<FilterOptions>({
    salespeople: [],
    courses: [],
  });

  useEffect(() => {
    fetchFilters();
  }, []);

  const fetchFilters = async () => {
    try {
      const response = await fetch("/api/enrollments/filters");
      const data = await response.json();
      setOptions(data);
    } catch (err) {
      console.error("Erro ao carregar filtros:", err);
    }
  };

  return options;
}
