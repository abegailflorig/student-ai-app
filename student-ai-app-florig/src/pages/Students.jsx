import { useEffect, useState } from "react";
import supabase from "../lib/supabase";
import toast from "react-hot-toast";
import {
  Plus,
  Pencil,
  Trash2,
  CircleUserRound,
  X,
  Loader2,
  GraduationCap,
} from "lucide-react";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    student_number: "",
    first_name: "",
    last_name: "",
    course: "",
    year_level: "",
  });

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("students")
        .select("id, student_number, first_name, last_name, course, year_level")
        .order("student_number", { ascending: true });

      if (error) throw error;
      setStudents(data || []);
    } catch (err) {
      toast.error("Error fetching students: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Input Handler
  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // Save (Insert/Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const toastId = toast.loading("Saving student...");
    try {
      if (editingStudent) {
        const { error } = await supabase
          .from("students")
          .update(formData)
          .eq("id", editingStudent.id);
        if (error) throw error;
        toast.success("Student updated successfully!");
      } else {
        const { error } = await supabase.from("students").insert([formData]);
        if (error) throw error;
        toast.success("Student added successfully!");
      }
      closeModal();
      fetchStudents();
    } catch (err) {
      toast.error("Error saving student: " + err.message);
    } finally {
      toast.dismiss(toastId);
    }
  };

  // Delete
  const handleDelete = async (id) => {
    toast((t) => (
      <div className="flex flex-col gap-2">
        <p>Are you sure you want to delete this student?</p>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              const { error } = await supabase
                .from("students")
                .delete()
                .eq("id", id);
              if (error) toast.error("Error deleting student: " + error.message);
              else {
                toast.success("Student deleted successfully!");
                fetchStudents();
              }
            }}
            className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600"
          >
            Yes
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="bg-gray-300 text-gray-800 px-3 py-1 rounded-md hover:bg-gray-400"
          >
            No
          </button>
        </div>
      </div>
    ));
  };

  // Edit
  const handleEdit = (student) => {
    setEditingStudent(student);
    setFormData(student);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingStudent(null);
    setFormData({
      student_number: "",
      first_name: "",
      last_name: "",
      course: "",
      year_level: "",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-fuchsia-100 to-pink-100 p-10">
      <div className="max-w-6xl mx-auto bg-white/70 backdrop-blur-lg border border-purple-200 rounded-3xl shadow-2xl p-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-purple-600 to-fuchsia-600 rounded-2xl shadow-lg">
              <CircleUserRound className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-700 to-fuchsia-600 bg-clip-text text-transparent">
              Student Management
            </h1>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white px-5 py-3 rounded-2xl hover:from-purple-700 hover:to-fuchsia-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <Plus size={20} /> Add Student
          </button>
        </div>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-purple-700 animate-fadeIn">
            <Loader2 className="animate-spin mb-3" size={42} />
            <p className="text-lg font-semibold">Loading students...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center text-purple-600 py-16 bg-white/60 rounded-2xl shadow-inner border border-purple-100">
            <GraduationCap size={48} className="mx-auto text-purple-400 mb-4" />
            No students found.
          </div>
        ) : (
          <table className="w-full border-collapse overflow-hidden rounded-2xl">
            <thead>
              <tr className="bg-gradient-to-r from-purple-100 to-fuchsia-100 text-purple-700">
                <th className="p-3 border">Student No.</th>
                <th className="p-3 border">Name</th>
                <th className="p-3 border">Course</th>
                <th className="p-3 border">Year</th>
                <th className="p-3 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr
                  key={s.id}
                  className="text-center border-b hover:bg-purple-50 transition-all"
                >
                  <td className="p-3 border font-semibold text-purple-700">
                    {s.student_number}
                  </td>
                  <td className="p-3 border">
                    {s.first_name} {s.last_name}
                  </td>
                  <td className="p-3 border text-purple-600 font-medium">
                    {s.course}
                  </td>
                  <td className="p-3 border">{s.year_level}</td>
                  <td className="p-3 border">
                    <div className="flex justify-center gap-3">
                      <button
                        onClick={() => handleEdit(s)}
                        className="p-2 rounded-xl bg-blue-100 text-blue-600 hover:bg-blue-200 transition-transform transform hover:scale-115 cursor-pointer"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-2 rounded-xl bg-red-100 text-red-600 hover:bg-red-200 transition-transform transform hover:scale-115 cursor-pointer"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white/90 border border-purple-200 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-fadeIn">
            <div className="bg-gradient-to-r from-purple-600 to-fuchsia-600 p-5 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">
                {editingStudent ? "Edit Student" : "Add New Student"}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 rounded-xl hover:bg-white/20 transition"
              >
                <X className="text-white" size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {[
                { name: "student_number", label: "Student Number" },
                { name: "first_name", label: "First Name" },
                { name: "last_name", label: "Last Name" },
                { name: "course", label: "Course (e.g., BSIT)" },
                { name: "year_level", label: "Year Level (1–4)", type: "number" },
              ].map((f) => (
                <div key={f.name}>
                  <label className="block text-sm font-semibold text-purple-700 mb-1">
                    {f.label}
                  </label>
                  <input
                    type={f.type || "text"}
                    name={f.name}
                    value={formData[f.name]}
                    onChange={handleChange}
                    required
                    className="w-full border-2 border-purple-200 rounded-xl p-3 focus:outline-none focus:border-purple-500 transition-all bg-purple-50/50"
                  />
                </div>
              ))}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-xl hover:from-purple-700 hover:to-fuchsia-700 transition shadow-lg font-semibold"
                >
                  {editingStudent ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}