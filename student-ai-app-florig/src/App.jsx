import { Toaster } from "react-hot-toast";
import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router";
import Landing from "./pages/Landing";
import Students from "./pages/Students";
import Subjects from "./pages/Subjects";
import Grades from "./pages/Grades";
import { Flower, Heart } from "lucide-react";

export default function App() {
  return (
    <Router>
      <div className="flex min-h-screen bg-gradient-to-br from-purple-600 via-purple-200 to-pink-100">
        <aside className="w-64 bg-white/70 backdrop-blur-md shadow-lg p-6 hidden md:block">
          <h1 className="text-2xl font-bold text-purple-700 mb-8">
            Student Grade Management System
          </h1>
          <nav className="space-y-4 md">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `block px-4 py-2 rounded-lg font-medium text-purple-700 ${
                  isActive ? "bg-purple-600 text-white" : ""
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/students"
              className={({ isActive }) =>
                `block px-4 py-2 rounded-lg font-medium text-purple-700 ${
                  isActive ? "bg-purple-600 text-white" : ""
                }`
              }
            >
              Students
            </NavLink>
            <NavLink
              to="/subjects"
              className={({ isActive }) =>
                `block px-4 py-2 rounded-lg font-medium text-purple-700 ${
                  isActive ? "bg-purple-600 text-white" : ""
                }`
              }
            >
              Subjects
            </NavLink>
            <NavLink
              to="/grades"
              className={({ isActive }) =>
                `block px-4 py-2 rounded-lg font-medium text-purple-700  ${
                  isActive ? "bg-purple-600 text-white" : ""
                }`
              }
            >
              Grades
            </NavLink>
          </nav>
        </aside>
        <div className="flex-1 flex flex-col">
          <header className="flex justify-between items-center p-4 bg-white/70 backdrop-blur-md shadow-md">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold text-purple-700">
                Welcome, Abegail
              </h2>
              <Flower className="text-pink-600 w-6 h-6" />
              <Heart className="text-red-600 w-6 h-6" />
            </div>
          </header>

          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/students" element={<Students />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/grades" element={<Grades />} />
            </Routes>
          </main>
        </div>
      </div>

      <Toaster position="top-right" reverseOrder={false} />
    </Router>
  );
}
