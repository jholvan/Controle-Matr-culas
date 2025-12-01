import { Users, DollarSign } from "lucide-react";

interface StatsCardsProps {
  count: number;
  total: number;
  month?: string;
}

const MONTH_NAMES: { [key: string]: string } = {
  "01": "Janeiro",
  "02": "Fevereiro",
  "03": "Março",
  "04": "Abril",
  "05": "Maio",
  "06": "Junho",
  "07": "Julho",
  "08": "Agosto",
  "09": "Setembro",
  "10": "Outubro",
  "11": "Novembro",
  "12": "Dezembro",
};

export default function StatsCards({ count, total, month }: StatsCardsProps) {
  const periodText = month ? `em ${MONTH_NAMES[month]}` : "no total";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-red-100 text-sm font-medium mb-1">Total de Matrículas</p>
            <p className="text-4xl font-bold">{count}</p>
            <p className="text-red-100 text-xs mt-1">{periodText}</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-full p-4">
            <Users size={32} />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-100 text-sm font-medium mb-1">Valor Total</p>
            <p className="text-4xl font-bold">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(total)}
            </p>
            <p className="text-green-100 text-xs mt-1">{periodText}</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-full p-4">
            <DollarSign size={32} />
          </div>
        </div>
      </div>
    </div>
  );
}
