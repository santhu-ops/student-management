import { useState, useEffect } from "react";

const API = "http://localhost:5000";

const COURSES = [
  "Computer Science",
  "Mechanical Eng",
  "Civil Eng",
  "Electronics",
];
const GRADES = ["A", "B", "C", "D"];
const TABS = ["Dashboard", "Students", "Add Student", "API Tester"];

function Toast({ toast }) {
  if (!toast) return null;
  const colors = {
    success: "bg-green-500",
    error: "bg-red-500",
    warning: "bg-yellow-500",
  };
  return (
    <div
      className={`fixed top-5 right-5 z-50 ${colors[toast.type]} text-white px-5 py-3 rounded-xl shadow-lg text-sm font-semibold`}
    >
      {toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "⚠️"}{" "}
      {toast.msg}
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className={`rounded-2xl p-5 border ${color}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-3xl font-black text-gray-800">{value}</div>
      <div className="text-sm text-gray-500 font-medium mt-1">{label}</div>
    </div>
  );
}

function Loader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <span className="ml-3 text-gray-500 font-medium">
        Loading from API...
      </span>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("Dashboard");
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [filterCourse, setFilterCourse] = useState("all");
  const [filterFees, setFilterFees] = useState("all");
  const [editStudent, setEditStudent] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);
  const [apiLog, setApiLog] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    age: "",
    email: "",
    phone: "",
    course: "Computer Science",
    year: "1",
    grade: "A",
    fees: "pending",
    address: "",
  });

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  function logApi(method, path, status) {
    setApiLog((prev) =>
      [
        {
          method,
          path,
          status,
          time: new Date().toLocaleTimeString(),
        },
        ...prev,
      ].slice(0, 10),
    );
  }

  async function fetchStudents() {
    try {
      setLoading(true);
      const res = await fetch(`${API}/api/students`);
      const data = await res.json();
      setStudents(data.data);
      logApi("GET", "/api/students", 200);
    } catch (err) {
      showToast("Cannot connect to backend! Is server running?", "error");
    } finally {
      setLoading(false);
    }
  }

  async function fetchStats() {
    try {
      const res = await fetch(`${API}/api/students/stats`);
      const data = await res.json();
      setStats(data.data);
      logApi("GET", "/api/students/stats", 200);
    } catch (err) {
      showToast("Cannot connect to backend!", "error");
    }
  }

  // ── Load on start ──
  useEffect(() => {
    fetchStudents();
    fetchStats();
  }, []);

  function validate(f) {
    const errs = {};
    if (!f.name.trim()) errs.name = "Name is required";
    if (!f.age) errs.age = "Age is required";
    if (!f.email.trim()) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(f.email)) errs.email = "Invalid email";
    if (!f.phone.trim()) errs.phone = "Phone is required";
    else if (f.phone.length !== 10) errs.phone = "Must be 10 digits";
    if (!f.address.trim()) errs.address = "Address is required";
    return errs;
  }

  async function handleAdd(e) {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API}/api/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          age: parseInt(form.age),
          year: parseInt(form.year),
        }),
      });
      const data = await res.json();

      if (data.success) {
        setStudents((prev) => [...prev, data.data]);
        logApi("POST", "/api/students", 201);
        showToast(`${data.data.name} added successfully!`);
        setForm({
          name: "",
          age: "",
          email: "",
          phone: "",
          course: "Computer Science",
          year: "1",
          grade: "A",
          fees: "pending",
          address: "",
        });
        setFormErrors({});
        fetchStats();
        setTab("Students");
      } else {
        showToast(data.message, "error");
        logApi("POST", "/api/students", 400);
      }
    } catch (err) {
      showToast("API Error! Is backend running?", "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEdit(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/api/students/${editStudent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editStudent),
      });
      const data = await res.json();

      if (data.success) {
        setStudents((prev) =>
          prev.map((s) => (s.id === editStudent.id ? data.data : s)),
        );
        logApi("PUT", `/api/students/${editStudent.id}`, 200);
        showToast("Student updated successfully!");
        setEditStudent(null);
        fetchStats();
      } else {
        showToast(data.message, "error");
      }
    } catch (err) {
      showToast("API Error! Is backend running?", "error");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete?")) return;
    try {
      const res = await fetch(`${API}/api/students/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (data.success) {
        setStudents((prev) => prev.filter((s) => s.id !== id));
        logApi("DELETE", `/api/students/${id}`, 200);
        showToast("Student deleted!", "warning");
        setViewStudent(null);
        fetchStats();
      } else {
        showToast(data.message, "error");
      }
    } catch (err) {
      showToast("API Error! Is backend running?", "error");
    }
  }

  // ── TOGGLE FEES → PATCH /api/students/:id/fees ───────────────────────────
  async function toggleFees(id) {
    const student = students.find((s) => s.id === id);
    const newStatus = student.fees === "paid" ? "pending" : "paid";
    try {
      const res = await fetch(`${API}/api/students/${id}/fees`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();

      if (data.success) {
        setStudents((prev) =>
          prev.map((s) => (s.id === id ? { ...s, fees: newStatus } : s)),
        );
        logApi("PATCH", `/api/students/${id}/fees`, 200);
        showToast(`Fees updated to ${newStatus}!`);
        fetchStats();
      }
    } catch (err) {
      showToast("API Error! Is backend running?", "error");
    }
  }

  // ── Filter ──
  const filtered = students.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase());
    const matchCourse = filterCourse === "all" || s.course === filterCourse;
    const matchFees = filterFees === "all" || s.fees === filterFees;
    return matchSearch && matchCourse && matchFees;
  });

  const inputCls =
    "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400";
  const errCls = "text-red-500 text-xs mt-1";

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap"
        rel="stylesheet"
      />
      <Toast toast={toast} />

      {/* ── VIEW MODAL ── */}
      {viewStudent && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                Student Details
              </h2>
              <button
                onClick={() => setViewStudent(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="space-y-3">
              {[
                ["ID", viewStudent.id],
                ["Name", viewStudent.name],
                ["Age", viewStudent.age],
                ["Email", viewStudent.email],
                ["Phone", viewStudent.phone],
                ["Course", viewStudent.course],
                ["Year", `Year ${viewStudent.year}`],
                ["Grade", viewStudent.grade],
                ["Address", viewStudent.address],
                ["Joining Date", viewStudent.joiningDate],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between text-sm border-b border-gray-50 pb-2"
                >
                  <span className="text-gray-500 font-medium">{k}</span>
                  <span className="text-gray-900 font-semibold">{v}</span>
                </div>
              ))}
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 font-medium">Fees</span>
                <span
                  className={`px-3 py-0.5 rounded-full text-xs font-bold ${viewStudent.fees === "paid" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}
                >
                  {viewStudent.fees}
                </span>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button
                onClick={() => {
                  setEditStudent(viewStudent);
                  setViewStudent(null);
                }}
                className="flex-1 bg-blue-500 text-white rounded-xl py-2 text-sm font-semibold hover:bg-blue-600"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(viewStudent.id)}
                className="flex-1 bg-red-50 text-red-500 rounded-xl py-2 text-sm font-semibold hover:bg-red-100"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── EDIT MODAL ── */}
      {editStudent && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Edit Student</h2>
              <button
                onClick={() => setEditStudent(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleEdit} className="space-y-3">
              <input
                className={inputCls}
                value={editStudent.name}
                onChange={(e) =>
                  setEditStudent({ ...editStudent, name: e.target.value })
                }
                placeholder="Full Name"
              />
              <input
                className={inputCls}
                value={editStudent.age}
                onChange={(e) =>
                  setEditStudent({ ...editStudent, age: e.target.value })
                }
                placeholder="Age"
                type="number"
              />
              <input
                className={inputCls}
                value={editStudent.phone}
                onChange={(e) =>
                  setEditStudent({ ...editStudent, phone: e.target.value })
                }
                placeholder="Phone"
              />
              <input
                className={inputCls}
                value={editStudent.address}
                onChange={(e) =>
                  setEditStudent({ ...editStudent, address: e.target.value })
                }
                placeholder="Address"
              />
              <select
                className={inputCls}
                value={editStudent.grade}
                onChange={(e) =>
                  setEditStudent({ ...editStudent, grade: e.target.value })
                }
              >
                {GRADES.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <select
                className={inputCls}
                value={editStudent.fees}
                onChange={(e) =>
                  setEditStudent({ ...editStudent, fees: e.target.value })
                }
              >
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
              </select>
              <button
                type="submit"
                className="w-full bg-blue-500 text-white rounded-xl py-2.5 font-semibold hover:bg-blue-600"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white text-lg">
              🎓
            </div>
            <div>
              <div className="font-black text-gray-900 text-lg leading-none">
                StudentMS
              </div>
              <div className="text-xs text-gray-400">Connected to REST API</div>
            </div>
          </div>
          <nav className="flex gap-1">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t ? "bg-blue-600 text-white" : "text-gray-500 hover:bg-gray-100"}`}
              >
                {t}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-xs text-gray-500 font-medium">
              API · localhost:5000
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">

        {tab === "Dashboard" && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-black text-gray-900">Dashboard</h1>
              <p className="text-gray-500 mt-1">Live data from REST API</p>
            </div>

            {loading ? (
              <Loader />
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatCard
                    label="Total Students"
                    value={stats?.total ?? 0}
                    icon="👨‍🎓"
                    color="bg-white border-gray-100"
                  />
                  <StatCard
                    label="Fees Paid"
                    value={stats?.feesPaid ?? 0}
                    icon="✅"
                    color="bg-green-50 border-green-100"
                  />
                  <StatCard
                    label="Fees Pending"
                    value={stats?.feesPending ?? 0}
                    icon="⏳"
                    color="bg-red-50 border-red-100"
                  />
                  <StatCard
                    label="Grade A"
                    value={stats?.gradeA ?? 0}
                    icon="🏆"
                    color="bg-yellow-50 border-yellow-100"
                  />
                </div>

                {/* Course wise */}
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <h2 className="font-bold text-gray-900 mb-4">
                    📚 Students by Course
                  </h2>
                  <div className="space-y-3">
                    {COURSES.map((c) => {
                      const count = students.filter(
                        (s) => s.course === c,
                      ).length;
                      const pct =
                        students.length > 0
                          ? Math.round((count / students.length) * 100)
                          : 0;
                      return (
                        <div key={c}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-gray-700">
                              {c}
                            </span>
                            <span className="font-bold text-gray-900">
                              {count} students
                            </span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full">
                            <div
                              className="h-2 bg-blue-500 rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Students */}
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-50 flex justify-between items-center">
                    <h2 className="font-bold text-gray-900">
                      🕐 Recent Students
                    </h2>
                    <span className="text-xs text-green-600 font-semibold bg-green-50 px-2 py-1 rounded-lg">
                      ● Live from API
                    </span>
                  </div>
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        {["ID", "Name", "Course", "Year", "Grade", "Fees"].map(
                          (h) => (
                            <th
                              key={h}
                              className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase"
                            >
                              {h}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {students
                        .slice(-5)
                        .reverse()
                        .map((s) => (
                          <tr key={s.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-mono text-blue-600 font-bold">
                              {s.id}
                            </td>
                            <td className="px-4 py-3 font-semibold text-gray-900">
                              {s.name}
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              {s.course}
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              Year {s.year}
                            </td>
                            <td className="px-4 py-3">
                              <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold">
                                {s.grade}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-bold ${s.fees === "paid" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}
                              >
                                {s.fees}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {tab === "Students" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-black text-gray-900">
                All Students
              </h1>
              <div className="flex gap-2">
                <button
                  onClick={fetchStudents}
                  className="bg-gray-100 text-gray-600 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-200"
                >
                  🔄 Refresh
                </button>
                <button
                  onClick={() => setTab("Add Student")}
                  className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700"
                >
                  + Add Student
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-3 flex-wrap">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="🔍 Search by name or ID..."
                className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-64"
              />
              <select
                value={filterCourse}
                onChange={(e) => setFilterCourse(e.target.value)}
                className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="all">All Courses</option>
                {COURSES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select
                value={filterFees}
                onChange={(e) => setFilterFees(e.target.value)}
                className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="all">All Fees</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
              </select>
              <span className="text-sm text-gray-500 self-center">
                Showing <strong>{filtered.length}</strong> of{" "}
                <strong>{students.length}</strong> students
              </span>
            </div>

            {loading ? (
              <Loader />
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {[
                        "ID",
                        "Name",
                        "Course",
                        "Year",
                        "Grade",
                        "Fees",
                        "Actions",
                      ].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map((s) => (
                      <tr
                        key={s.id}
                        className="hover:bg-blue-50 transition-colors"
                      >
                        <td className="px-4 py-3 font-mono text-blue-600 font-bold text-xs">
                          {s.id}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-gray-900">
                            {s.name}
                          </div>
                          <div className="text-xs text-gray-400">{s.email}</div>
                        </td>
                        <td className="px-4 py-3 text-gray-600">{s.course}</td>
                        <td className="px-4 py-3 text-gray-600">
                          Year {s.year}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-bold ${s.grade === "A" ? "bg-green-100 text-green-700" : s.grade === "B" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"}`}
                          >
                            {s.grade}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => toggleFees(s.id)}
                            className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${s.fees === "paid" ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-red-100 text-red-600 hover:bg-red-200"}`}
                          >
                            {s.fees}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button
                              onClick={() => {
                                setViewStudent(s);
                                logApi("GET", `/api/students/${s.id}`, 200);
                              }}
                              className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-semibold hover:bg-gray-200"
                            >
                              View
                            </button>
                            <button
                              onClick={() => setEditStudent(s)}
                              className="px-3 py-1 bg-blue-100 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-200"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(s.id)}
                              className="px-3 py-1 bg-red-50 text-red-500 rounded-lg text-xs font-semibold hover:bg-red-100"
                            >
                              Del
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <p className="text-center text-gray-400 py-10">
                    No students found
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {tab === "Add Student" && (
          <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="text-3xl font-black text-gray-900">
              Add New Student
            </h1>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">
                      Full Name *
                    </label>
                    <input
                      className={inputCls}
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="e.g. Ankit Sharma"
                    />
                    {formErrors.name && (
                      <p className={errCls}>{formErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">
                      Age *
                    </label>
                    <input
                      className={inputCls}
                      type="number"
                      value={form.age}
                      onChange={(e) =>
                        setForm({ ...form, age: e.target.value })
                      }
                      placeholder="e.g. 20"
                    />
                    {formErrors.age && (
                      <p className={errCls}>{formErrors.age}</p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">
                    Email *
                  </label>
                  <input
                    className={inputCls}
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="e.g. name@college.com"
                  />
                  {formErrors.email && (
                    <p className={errCls}>{formErrors.email}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">
                    Phone *
                  </label>
                  <input
                    className={inputCls}
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="10 digit number"
                    maxLength={10}
                  />
                  {formErrors.phone && (
                    <p className={errCls}>{formErrors.phone}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">
                      Course *
                    </label>
                    <select
                      className={inputCls}
                      value={form.course}
                      onChange={(e) =>
                        setForm({ ...form, course: e.target.value })
                      }
                    >
                      {COURSES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">
                      Year *
                    </label>
                    <select
                      className={inputCls}
                      value={form.year}
                      onChange={(e) =>
                        setForm({ ...form, year: e.target.value })
                      }
                    >
                      {[1, 2, 3, 4].map((y) => (
                        <option key={y} value={y}>
                          Year {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">
                      Grade
                    </label>
                    <select
                      className={inputCls}
                      value={form.grade}
                      onChange={(e) =>
                        setForm({ ...form, grade: e.target.value })
                      }
                    >
                      {GRADES.map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1 block">
                      Fees Status
                    </label>
                    <select
                      className={inputCls}
                      value={form.fees}
                      onChange={(e) =>
                        setForm({ ...form, fees: e.target.value })
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1 block">
                    Address *
                  </label>
                  <input
                    className={inputCls}
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    placeholder="e.g. Chennai, TN"
                  />
                  {formErrors.address && (
                    <p className={errCls}>{formErrors.address}</p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 text-white rounded-xl py-3 font-bold text-sm hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? "Adding..." : "➕ Add Student"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ════ API TESTER ════ */}
        {tab === "API Tester" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-black text-gray-900">API Tester</h1>
              <p className="text-gray-500 mt-1">
                Base URL:{" "}
                <code className="bg-gray-100 px-2 py-0.5 rounded text-orange-600 text-sm">
                  http://localhost:5000
                </code>
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {["Method", "Endpoint", "Description"].map((h) => (
                      <th
                        key={h}
                        className="px-5 py-3 text-left text-xs font-bold text-gray-500 uppercase"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {[
                    ["GET", "/api/health", "Is server running?"],
                    ["GET", "/api/students", "Get all students"],
                    ["GET", "/api/students?fees=pending", "Filter by fees"],
                    ["GET", "/api/students/stats", "Get stats summary"],
                    ["GET", "/api/students/:id", "Get one student"],
                    ["POST", "/api/students", "Add new student"],
                    ["PUT", "/api/students/:id", "Update student"],
                    ["PATCH", "/api/students/:id/fees", "Update fees only"],
                    ["DELETE", "/api/students/:id", "Delete student"],
                    ["GET", "/api/courses", "Get all courses"],
                    ["GET", "/api/courses/:id", "Course + students"],
                  ].map(([m, p, d]) => (
                    <tr key={p} className="hover:bg-gray-50">
                      <td className="px-5 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-black ${m === "GET" ? "bg-green-100 text-green-700" : m === "POST" ? "bg-blue-100 text-blue-700" : m === "PUT" ? "bg-yellow-100 text-yellow-700" : m === "PATCH" ? "bg-purple-100 text-purple-700" : "bg-red-100 text-red-600"}`}
                        >
                          {m}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-mono text-gray-800 text-xs">
                        {p}
                      </td>
                      <td className="px-5 py-3 text-gray-500">{d}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Sample JSON */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-gray-900 rounded-2xl p-5">
                <div className="text-blue-400 text-xs font-bold mb-3 uppercase tracking-wider">
                  POST /api/students — Request Body
                </div>
                <pre className="text-xs text-gray-300 leading-relaxed">{`{
  "name": "Ankit Sharma",
  "age": 20,
  "email": "ankit@college.com",
  "phone": "9876543210",
  "course": "Computer Science",
  "year": 2,
  "grade": "A",
  "fees": "pending",
  "address": "Chennai, TN"
}`}</pre>
              </div>
              <div className="bg-gray-900 rounded-2xl p-5">
                <div className="text-green-400 text-xs font-bold mb-3 uppercase tracking-wider">
                  GET /api/students/stats — Response
                </div>
                <pre className="text-xs text-gray-300 leading-relaxed">{`{
  "success": true,
  "data": {
    "total": 8,
    "feesPaid": 5,
    "feesPending": 3,
    "gradeA": 4,
    "courseWise": {
      "Computer Science": 3,
      "Mechanical Eng": 2
    }
  }
}`}</pre>
              </div>
            </div>

            {/* Live API Log */}
            <div className="bg-gray-900 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-gray-400 text-xs ml-2 font-mono">
                  Live API Log — Real HTTP Calls
                </span>
              </div>
              {apiLog.length === 0 && (
                <p className="text-gray-500 text-xs font-mono">
                  Interact with the app to see real API calls here...
                </p>
              )}
              {apiLog.map((log, i) => (
                <div
                  key={i}
                  className="flex gap-4 text-xs font-mono py-1 border-b border-gray-800 last:border-0"
                >
                  <span className="text-gray-500">{log.time}</span>
                  <span
                    className={`font-bold ${log.method === "GET" ? "text-green-400" : log.method === "POST" ? "text-blue-400" : log.method === "DELETE" ? "text-red-400" : "text-purple-400"}`}
                  >
                    {log.method}
                  </span>
                  <span className="text-gray-300">{log.path}</span>
                  <span className="text-green-400">{log.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
