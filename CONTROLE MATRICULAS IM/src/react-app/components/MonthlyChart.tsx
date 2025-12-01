import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const MONTH_NAMES: { [key: string]: string } = {
  "01": "Jan",
  "02": "Fev",
  "03": "Mar",
  "04": "Abr",
  "05": "Mai",
  "06": "Jun",
  "07": "Jul",
  "08": "Ago",
  "09": "Set",
  "10": "Out",
  "11": "Nov",
  "12": "Dez",
};

export default function MonthlyChart() {
  const [data, setData] = useState<any[]>([]);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    fetchMonthlyStats();
  }, []);

  const fetchMonthlyStats = async () => {
    try {
      const response = await fetch(`/api/enrollments/monthly-stats?year=${currentYear}`);
      const result = await response.json();
      
      const formattedData = result.map((item: any) => ({
        month: MONTH_NAMES[item.month] || item.month,
        Matrículas: parseInt(item.count),
        "Valor Total": parseFloat(item.total),
      }));
      
      setData(formattedData);
    } catch (err) {
      console.error("Erro ao carregar dados do gráfico:", err);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-6">
        Matrículas por Mês - {currentYear}
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip
            formatter={(value: any, name: string) => {
              if (name === "Valor Total") {
                return new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(value);
              }
              return value;
            }}
          />
          <Legend />
          <Bar yAxisId="left" dataKey="Matrículas" fill="#dc2626" radius={[8, 8, 0, 0]} />
          <Bar yAxisId="right" dataKey="Valor Total" fill="#16a34a" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
