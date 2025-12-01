import z from "zod";

export const EnrollmentSchema = z.object({
  id: z.number().optional(),
  student_name: z.string().min(1, "Nome do aluno é obrigatório"),
  course: z.string().min(1, "Curso é obrigatório"),
  shift: z.enum(["Manhã", "Tarde", "Noite"]),
  salesperson: z.string().min(1, "Vendedor é obrigatório"),
  amount: z.number().positive("Valor deve ser positivo"),
  payment_method: z.string().min(1, "Forma de pagamento é obrigatória"),
  enrollment_date: z.string().min(1, "Data de matrícula é obrigatória"),
  notes: z.string().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type Enrollment = z.infer<typeof EnrollmentSchema>;

export const EnrollmentCreateSchema = EnrollmentSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const EnrollmentUpdateSchema = EnrollmentCreateSchema.partial();
