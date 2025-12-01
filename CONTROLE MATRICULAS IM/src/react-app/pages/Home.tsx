import { useState } from "react";
import { Plus, Download, FileText } from "lucide-react";
import { useEnrollments } from "@/react-app/hooks/useEnrollments";
import { useFilters } from "@/react-app/hooks/useFilters";
import { useStats } from "@/react-app/hooks/useStats";
import EnrollmentModal from "@/react-app/components/EnrollmentModal";
import FilterBar from "@/react-app/components/FilterBar";
import StatsCards from "@/react-app/components/StatsCards";
import EnrollmentsTable from "@/react-app/components/EnrollmentsTable";
import MonthlyChart from "@/react-app/components/MonthlyChart";
import { Enrollment } from "@/shared/types";
import jsPDF from "jspdf";

export default function Home() {
  const [filters, setFilters] = useState({
    month: "",
    salesperson: "",
    course: "",
    search: "",
    startDate: "",
    endDate: "",
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEnrollment, setEditingEnrollment] = useState<Enrollment | undefined>();

  const { enrollments, loading, createEnrollment, updateEnrollment, deleteEnrollment } =
    useEnrollments(filters);
  const { salespeople, courses } = useFilters();
  const stats = useStats(filters.month, new Date().getFullYear().toString());

  const handleSave = async (enrollment: Omit<Enrollment, "id"> | Enrollment) => {
    if ("id" in enrollment && enrollment.id) {
      const { id, created_at, updated_at, ...data } = enrollment;
      await updateEnrollment(id, data);
    } else {
      await createEnrollment(enrollment);
    }
  };

  const handleEdit = (enrollment: Enrollment) => {
    setEditingEnrollment(enrollment);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingEnrollment(undefined);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text("Instituto Mix Campo Largo", 14, 20);
    doc.setFontSize(14);
    doc.text("Relatório de Matrículas", 14, 30);
    
    doc.setFontSize(10);
    let y = 45;
    
    enrollments.forEach((enrollment, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      
      doc.text(`${index + 1}. ${enrollment.student_name}`, 14, y);
      y += 6;
      doc.text(`   Curso: ${enrollment.course} | Vendedor: ${enrollment.salesperson}`, 14, y);
      y += 6;
      doc.text(`   Valor: R$ ${enrollment.amount.toFixed(2)} | Data: ${new Date(enrollment.enrollment_date).toLocaleDateString("pt-BR")}`, 14, y);
      y += 10;
    });
    
    doc.save("matriculas.pdf");
  };

  const exportToExcel = () => {
    const headers = ["Aluno", "Curso", "Turno", "Vendedor", "Valor", "Pagamento", "Data"];
    const rows = enrollments.map(e => [
      e.student_name,
      e.course,
      e.shift,
      e.salesperson,
      e.amount,
      e.payment_method,
      new Date(e.enrollment_date).toLocaleDateString("pt-BR")
    ]);

    let csv = headers.join(",") + "\n";
    rows.forEach(row => {
      csv += row.map(cell => `"${cell}"`).join(",") + "\n";
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "matriculas.csv");
    link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold mb-2">Instituto Mix Campo Largo</h1>
          <p className="text-red-100">Sistema de Controle de Matrículas</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Gerenciar Matrículas</h2>
            <p className="text-gray-600">Cadastre e acompanhe todas as matrículas</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={exportToExcel}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-md font-semibold"
            >
              <Download size={18} />
              Excel
            </button>
            <button
              onClick={exportToPDF}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-md font-semibold"
            >
              <FileText size={18} />
              PDF
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition shadow-lg font-semibold"
            >
              <Plus size={20} />
              Nova Matrícula
            </button>
          </div>
        </div>

        <StatsCards count={stats.count} total={stats.total} month={filters.month} />

        <FilterBar
          filters={filters}
          onFilterChange={setFilters}
          salespeople={salespeople}
          courses={courses}
        />

        {loading ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="animate-spin inline-block w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full"></div>
            <p className="text-gray-600 mt-4">Carregando matrículas...</p>
          </div>
        ) : (
          <EnrollmentsTable
            enrollments={enrollments}
            onEdit={handleEdit}
            onDelete={deleteEnrollment}
          />
        )}

        <div className="mt-8">
          <MonthlyChart />
        </div>
      </div>

      <EnrollmentModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        enrollment={editingEnrollment}
      />
    </div>
  );
}
