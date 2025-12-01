import { useState } from "react";
import { Edit, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import { Enrollment } from "@/shared/types";

interface EnrollmentsTableProps {
  enrollments: Enrollment[];
  onEdit: (enrollment: Enrollment) => void;
  onDelete: (id: number) => void;
}

type SortField = "student_name" | "course" | "salesperson" | "amount" | "enrollment_date";
type SortDirection = "asc" | "desc";

export default function EnrollmentsTable({ enrollments, onEdit, onDelete }: EnrollmentsTableProps) {
  const [sortField, setSortField] = useState<SortField>("enrollment_date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedEnrollments = [...enrollments].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    
    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    
    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    }
    
    return 0;
  });

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" ? <ChevronUp size={16} /> : <ChevronDown size={16} />;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-red-600 to-red-700 text-white">
            <tr>
              <th
                className="px-6 py-4 text-left text-sm font-bold cursor-pointer hover:bg-red-800 transition"
                onClick={() => handleSort("student_name")}
              >
                <div className="flex items-center gap-2">
                  Aluno
                  <SortIcon field="student_name" />
                </div>
              </th>
              <th
                className="px-6 py-4 text-left text-sm font-bold cursor-pointer hover:bg-red-800 transition"
                onClick={() => handleSort("course")}
              >
                <div className="flex items-center gap-2">
                  Curso
                  <SortIcon field="course" />
                </div>
              </th>
              <th
                className="px-6 py-4 text-left text-sm font-bold cursor-pointer hover:bg-red-800 transition"
                onClick={() => handleSort("salesperson")}
              >
                <div className="flex items-center gap-2">
                  Vendedor
                  <SortIcon field="salesperson" />
                </div>
              </th>
              <th
                className="px-6 py-4 text-left text-sm font-bold cursor-pointer hover:bg-red-800 transition"
                onClick={() => handleSort("amount")}
              >
                <div className="flex items-center gap-2">
                  Valor
                  <SortIcon field="amount" />
                </div>
              </th>
              <th
                className="px-6 py-4 text-left text-sm font-bold cursor-pointer hover:bg-red-800 transition"
                onClick={() => handleSort("enrollment_date")}
              >
                <div className="flex items-center gap-2">
                  Data
                  <SortIcon field="enrollment_date" />
                </div>
              </th>
              <th className="px-6 py-4 text-center text-sm font-bold">Ações</th>
            </tr>
          </thead>
          <tbody>
            {sortedEnrollments.map((enrollment, index) => (
              <tr
                key={enrollment.id}
                className={`border-b border-gray-200 hover:bg-red-50 transition ${
                  index % 2 === 0 ? "bg-white" : "bg-gray-50"
                }`}
              >
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {enrollment.student_name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{enrollment.course}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{enrollment.salesperson}</td>
                <td className="px-6 py-4 text-sm font-semibold text-green-600">
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(enrollment.amount)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {new Date(enrollment.enrollment_date).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onEdit(enrollment)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                      title="Editar"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("Tem certeza que deseja excluir esta matrícula?")) {
                          onDelete(enrollment.id!);
                        }
                      }}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition"
                      title="Excluir"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sortedEnrollments.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            Nenhuma matrícula encontrada
          </div>
        )}
      </div>
    </div>
  );
}
