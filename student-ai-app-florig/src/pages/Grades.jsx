import { useEffect, useState } from "react";
import supabase from "../lib/supabase";
import { PDFViewer } from "@react-pdf/renderer";
import StudentReportDocument from "../pdfTemplates/StudentReportDocument";
import { BookOpen, Loader2, ChartNoAxesCombined } from "lucide-react";
import toast from "react-hot-toast";

export default function Grades() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false); 
  const [fetchLoading, setFetchLoading] = useState(true); //spinner for fetching data

  // with loading
  const fetchSubjectsAndStudents = async () => {
    setFetchLoading(true);
    try {
      const { data: subjectData, error: subjectError } = await supabase
        .from("subjects")
        .select("id, subject_code, subject_name, instructor")
        .order("subject_code", { ascending: true });
      if (subjectError) throw subjectError;
      setSubjects(subjectData || []);

      const { data: studentData, error: studentError } = await supabase
        .from("students")
        .select("id, student_number, first_name, last_name, course, year_level")
        .order("student_number", { ascending: true });
      if (studentError) throw studentError;
      setStudents(studentData || []);
    } catch (error) {
      console.error("Error fetching data:", error.message);
      toast.error("Failed to fetch subjects or students.");
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjectsAndStudents();
  }, []);

  //Fetch grades with spinner
  const fetchGrades = async (subjectId) => {
    if (!subjectId) return;
    setFetchLoading(true);
    try {
      const { data, error } = await supabase
        .from("grades")
        .select("*")
        .eq("subject_id", subjectId);
      if (error) throw error;
      setGrades(data || []);
    } catch (error) {
      toast.error("Failed to load grades.");
      console.error(error);
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    if (selectedSubject) fetchGrades(selectedSubject);
  }, [selectedSubject]);

  const computeOverall = (g) => {
    const prelim = Number(g.prelim || 0);
    const midterm = Number(g.midterm || 0);
    const semifinal = Number(g.semifinal || 0);
    const final = Number(g.final || 0);
    if (!prelim && !midterm && !semifinal && !final) return "";
    return ((prelim + midterm + semifinal + final) / 4).toFixed(2);
  };

  const handleChange = (studentId, field, value) => {
    setGrades((prev) => {
      const existing = prev.find((g) => g.student_id === studentId);
      if (existing)
        return prev.map((g) =>
          g.student_id === studentId ? { ...g, [field]: value } : g
        );
      return [
        ...prev,
        { student_id: studentId, subject_id: selectedSubject, [field]: value },
      ];
    });
  };

  const saveGrades = async () => {
    try {
      toast.loading("Saving grades...");
      for (const g of grades) {
        const { data: existing } = await supabase
          .from("grades")
          .select("*")
          .eq("student_id", g.student_id)
          .eq("subject_id", selectedSubject)
          .single();

        if (existing) {
          await supabase.from("grades").update(g).eq("id", existing.id);
        } else {
          await supabase.from("grades").insert([g]);
        }
      }
      toast.dismiss();
      toast.success("Grades saved successfully!");
      fetchGrades(selectedSubject);
    } catch (error) {
      toast.dismiss();
      toast.error("Error saving grades: " + error.message);
    }
  };

  const generateReport = async () => {
    if (!selectedSubject) return toast.error("Please select a subject first!");
    setLoading(true);
    setReport(null);
    toast.loading("Generating AI report...");

    try {
      const { data: subject } = await supabase
        .from("subjects")
        .select("subject_name")
        .eq("id", selectedSubject)
        .single();

      const { data: gradesData } = await supabase
        .from("grades")
        .select(`
          id,
          student_id,
          prelim,
          midterm,
          semifinal,
          final,
          students ( first_name, last_name )
        `)
        .eq("subject_id", selectedSubject);

      if (!gradesData || gradesData.length === 0) {
        toast.dismiss();
        setLoading(false);
        return toast.error("No grades available for this subject.");
      }

      const results = gradesData.map((g) => {
        const avg =
          (Number(g.prelim || 0) +
            Number(g.midterm || 0) +
            Number(g.semifinal || 0) +
            Number(g.final || 0)) / 4;
        return {
          name: `${g.students.first_name} ${g.students.last_name}`,
          prelim: g.prelim,
          midterm: g.midterm,
          semifinal: g.semifinal,
          final: g.final,
          overall: avg.toFixed(2),
          status: avg <= 2.5 ? "Passed" : "Failed",
        };
      });

      const passedStudents = results
        .filter((r) => r.status === "Passed")
        .map((r) => r.name);
      const failedStudents = results
        .filter((r) => r.status === "Failed")
        .map((r) => r.name);

      const analysis = `
      In "${subject.subject_name}", ${results.length} students were analyzed.
      ${passedStudents.length} passed and ${failedStudents.length} failed.
      Overall performance is ${
              passedStudents.length > failedStudents.length
                ? "above average"
                : "below average"
            }.
      `;

      setReport({
        analysis,
        passedStudents,
        failedStudents,
        results,
        subject,
      });

      toast.dismiss();
      toast.success("AI Report generated successfully!");
    } catch (err) {
      toast.dismiss();
      toast.error("Error generating report: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-fuchsia-100 to-pink-100 p-10">
      <div className="max-w-6xl mx-auto bg-white/70 backdrop-blur-md border border-purple-200 rounded-3xl shadow-2xl p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-gradient-to-br from-purple-600 to-fuchsia-600 rounded-2xl shadow-lg">
            <BookOpen className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-700 to-fuchsia-600 bg-clip-text text-transparent">
            Grades Management
          </h1>
        </div>

        {fetchLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-purple-600">
            <Loader2 className="animate-spin mb-3" size={40} />
            <p className="text-lg font-semibold">Loading data, please wait...</p>
          </div>
        ) : (
          <>
            <select
              className="border-2 border-purple-200 p-3 rounded-xl mb-6 w-full max-w-sm focus:border-purple-500 focus:outline-none bg-purple-50/60"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="">Select Subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.subject_code} - {s.subject_name} ({s.instructor})
                </option>
              ))}
            </select>

            {selectedSubject && (
              <>
                <div className="overflow-x-auto rounded-2xl border border-purple-100 shadow-inner">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gradient-to-r from-purple-200 to-fuchsia-100 text-purple-900">
                        <th className="p-3 border">Student No.</th>
                        <th className="p-3 border">Name</th>
                        <th className="p-3 border">Course</th>
                        <th className="p-3 border">Year</th>
                        <th className="p-3 border">Prelim</th>
                        <th className="p-3 border">Midterm</th>
                        <th className="p-3 border">Semifinal</th>
                        <th className="p-3 border">Final</th>
                        <th className="p-3 border">Overall</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s, i) => {
                        const g = grades.find((gr) => gr.student_id === s.id) || {};
                        return (
                          <tr
                            key={s.id}
                            className={`border-b text-center transition-all ${
                              i % 2 === 0 ? "bg-white/60" : "bg-purple-50/40"
                            } hover:bg-purple-100/70`}
                          >
                            <td className="p-3 border">{s.student_number}</td>
                            <td className="p-3 border">
                              {s.first_name} {s.last_name}
                            </td>
                            <td className="p-3 border">{s.course}</td>
                            <td className="p-3 border">{s.year_level}</td>
                            {["prelim", "midterm", "semifinal", "final"].map((f) => (
                              <td key={f} className="p-3 border">
                                <input
                                  type="number"
                                  value={g[f] || ""}
                                  onChange={(e) => handleChange(s.id, f, e.target.value)}
                                  className="w-20 p-2 border border-purple-200 rounded-lg text-center focus:border-purple-500 focus:outline-none"
                                />
                              </td>
                            ))}
                            <td
                              className={`p-3 border font-semibold bg-purple-150 ${
                                computeOverall(g)
                                  ? computeOverall(g) <= 2.5
                                    ? "text-green-700 bg-green-100"
                                    : "text-red-700 bg-red-100"
                                  : ""
                              }`}
                            >
                              {computeOverall(g)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-8 flex gap-4">
                  <button
                    onClick={saveGrades}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-semibold shadow-lg hover:from-purple-700 hover:to-fuchsia-700 transition-all transform hover:scale-105"
                  >
                    Save Grades
                  </button>
                  <button
                    onClick={generateReport}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-lg hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105"
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="animate-spin" size={18} />{" "}
                        Analyzing...
                      </span>
                    ) : (
                      "Generate AI Report"
                    )}
                  </button>
                </div>
              </>
            )}

            {report && (
              <div className="mt-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-gradient-to-br from-purple-600 to-fuchsia-600 rounded-2xl shadow-lg">
                  <ChartNoAxesCombined className="text-white" size={28} />
                </div>
                <h2 className="text-2xl font-semibold text-purple-700">
                  AI Analysis Report
                </h2>
              </div>
              <div className="rounded-2xl overflow-hidden border border-purple-200 shadow-lg">
                <PDFViewer width="100%" height="700">
                  <StudentReportDocument report={report} />
                </PDFViewer>
              </div>
            </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
