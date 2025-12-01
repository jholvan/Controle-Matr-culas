import { Hono } from "hono";
import { cors } from "hono/cors";
import { EnrollmentCreateSchema, EnrollmentUpdateSchema } from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

app.use("/*", cors());

// Get all enrollments with optional filters
app.get("/api/enrollments", async (c) => {
  const { month, salesperson, course, search, startDate, endDate } = c.req.query();
  
  let query = "SELECT * FROM enrollments WHERE 1=1";
  const params: any[] = [];

  if (month) {
    query += " AND strftime('%m', enrollment_date) = ?";
    params.push(month.padStart(2, '0'));
  }

  if (salesperson) {
    query += " AND salesperson = ?";
    params.push(salesperson);
  }

  if (course) {
    query += " AND course = ?";
    params.push(course);
  }

  if (search) {
    query += " AND student_name LIKE ?";
    params.push(`%${search}%`);
  }

  if (startDate && endDate) {
    query += " AND enrollment_date BETWEEN ? AND ?";
    params.push(startDate, endDate);
  }

  query += " ORDER BY enrollment_date DESC";

  const result = await c.env.DB.prepare(query).bind(...params).all();
  return c.json(result.results || []);
});

// Get unique values for filters
app.get("/api/enrollments/filters", async (c) => {
  const salespeople = await c.env.DB.prepare(
    "SELECT DISTINCT salesperson FROM enrollments ORDER BY salesperson"
  ).all();
  
  const courses = await c.env.DB.prepare(
    "SELECT DISTINCT course FROM enrollments ORDER BY course"
  ).all();

  return c.json({
    salespeople: salespeople.results?.map((r: any) => r.salesperson) || [],
    courses: courses.results?.map((r: any) => r.course) || [],
  });
});

// Get statistics
app.get("/api/enrollments/stats", async (c) => {
  const { month, year } = c.req.query();
  
  let query = "SELECT COUNT(*) as count, SUM(amount) as total FROM enrollments WHERE 1=1";
  const params: any[] = [];

  if (month && year) {
    query += " AND strftime('%m', enrollment_date) = ? AND strftime('%Y', enrollment_date) = ?";
    params.push(month.padStart(2, '0'), year);
  }

  const result = await c.env.DB.prepare(query).bind(...params).first();
  
  return c.json({
    count: result?.count || 0,
    total: result?.total || 0,
  });
});

// Get monthly stats for chart
app.get("/api/enrollments/monthly-stats", async (c) => {
  const { year } = c.req.query();
  const yearParam = year || new Date().getFullYear().toString();

  const result = await c.env.DB.prepare(`
    SELECT 
      strftime('%m', enrollment_date) as month,
      COUNT(*) as count,
      SUM(amount) as total
    FROM enrollments
    WHERE strftime('%Y', enrollment_date) = ?
    GROUP BY strftime('%m', enrollment_date)
    ORDER BY month
  `).bind(yearParam).all();

  return c.json(result.results || []);
});

// Create enrollment
app.post("/api/enrollments", async (c) => {
  const body = await c.req.json();
  const parsed = EnrollmentCreateSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: parsed.error.errors }, 400);
  }

  const data = parsed.data;
  
  const result = await c.env.DB.prepare(`
    INSERT INTO enrollments (
      student_name, course, shift, salesperson, amount, 
      payment_method, enrollment_date, notes, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `).bind(
    data.student_name,
    data.course,
    data.shift,
    data.salesperson,
    data.amount,
    data.payment_method,
    data.enrollment_date,
    data.notes || null
  ).run();

  return c.json({ id: result.meta.last_row_id }, 201);
});

// Update enrollment
app.put("/api/enrollments/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const parsed = EnrollmentUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: parsed.error.errors }, 400);
  }

  const data = parsed.data;
  const updates: string[] = [];
  const params: any[] = [];

  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined) {
      updates.push(`${key} = ?`);
      params.push(value);
    }
  });

  if (updates.length === 0) {
    return c.json({ error: "No fields to update" }, 400);
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  params.push(id);

  await c.env.DB.prepare(`
    UPDATE enrollments SET ${updates.join(", ")} WHERE id = ?
  `).bind(...params).run();

  return c.json({ success: true });
});

// Delete enrollment
app.delete("/api/enrollments/:id", async (c) => {
  const id = c.req.param("id");
  
  await c.env.DB.prepare("DELETE FROM enrollments WHERE id = ?").bind(id).run();
  
  return c.json({ success: true });
});

export default app;
