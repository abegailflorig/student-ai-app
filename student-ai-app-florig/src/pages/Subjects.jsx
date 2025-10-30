import { useEffect, useState } from "react";
import supabase from "../lib/supabase";
import { Plus, Pencil, Trash2, LibraryBig, X, Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [formData, setFormData] = useState({
    subject_code: "",
    subject_name: "",
    instructor: "",
  });
  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("subjects")
        .select("id, subject_code, subject_name, instructor")
        .order("subject_code", { ascending: true });
      if (error) throw error;
      setSubjects(data || []);
    } catch (err) {
      toast.error("Error fetching subjects: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSubject) {
        const { error } = await supabase
          .from("subjects")
          .update(formData)
          .eq("id", editingSubject.id);
        if (error) throw error;
        toast.success("Subject updated successfully!");
      } else {
        const { error } = await supabase.from("subjects").insert([formData]);
        if (error) throw error;
        toast.success("Subject added successfully!");
      }
      closeModal();
      fetchSubjects();
    } catch (err) {
      toast.error("Error saving subject: " + err.message);
    }
  };
  const handleDelete = async (id) => {
    toast((t) => (
      <div className="flex flex-col gap-2">
        <p>Are you sure you want to delete this subject?</p>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              const { error } = await supabase
                .from("subjects")
                .delete()
                .eq("id", id);
              if (error)
                toast.error("Error deleting subject: " + error.message);
              else {
                toast.success("Subject deleted successfully!");
                fetchSubjects();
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

  const handleEdit = (subject) => {
    setEditingSubject(subject);
    setFormData(subject);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSubject(null);
    setFormData({ subject_code: "", subject_name: "", instructor: "" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-fuchsia-100 to-pink-100 p-10">
      <Toaster position="top-right" reverseOrder={false} />

      <div className="max-w-5xl mx-auto bg-white/70 backdrop-blur-md border border-purple-200 rounded-3xl shadow-2xl p-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-purple-600 to-fuchsia-600 rounded-2xl shadow-lg">
              <LibraryBig className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-700 to-fuchsia-600 bg-clip-text text-transparent">
              Subject Management
            </h1>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white px-5 py-3 rounded-2xl hover:from-purple-700 hover:to-fuchsia-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <Plus size={20} /> Add Subject
          </button>
        </div>
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
            <p className="ml-3 text-purple-600 font-semibold">
              Loading subjects...
            </p>
          </div>
        ) : subjects.length === 0 ? (
          <div className="text-center text-purple-600 py-16 bg-white/60 rounded-2xl shadow-inner border border-purple-100">
            <BookOpen size={48} className="mx-auto text-purple-400 mb-4" />
            No subjects found.
          </div>
        ) : (
          <table className="w-full border-collapse overflow-hidden rounded-2xl">
            <thead>
              <tr className="bg-gradient-to-r from-purple-100 to-fuchsia-100 text-purple-700">
                <th className="p-3 border">Code</th>
                <th className="p-3 border">Subject Name</th>
                <th className="p-3 border">Instructor</th>
                <th className="p-3 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s) => (
                <tr
                  key={s.id}
                  className="text-center border-b hover:bg-purple-50 transition-all"
                >
                  <td className="p-3 border font-semibold text-purple-700">
                    {s.subject_code}
                  </td>
                  <td className="p-3 border text-gray-800">{s.subject_name}</td>
                  <td className="p-3 border text-purple-600 font-medium">
                    {s.instructor}
                  </td>
                  <td className="p-3 border">
                    <div className="flex justify-center gap-3">
                      <button
                        onClick={() => handleEdit(s)}
                        className="p-2 rounded-xl bg-blue-100 text-blue-600 hover:bg-blue-200 transition"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-2 rounded-xl bg-red-100 text-red-600 hover:bg-red-200 transition"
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
                {editingSubject ? "Edit Subject" : "Add New Subject"}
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
                { name: "subject_code", label: "Subject Code" },
                { name: "subject_name", label: "Subject Name" },
                { name: "instructor", label: "Instructor" },
              ].map((f) => (
                <div key={f.name}>
                  <label className="block text-sm font-semibold text-purple-700 mb-1">
                    {f.label}
                  </label>
                  <input
                    type="text"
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
                  {editingSubject ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
