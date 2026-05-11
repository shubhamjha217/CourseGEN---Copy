import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppTopNav from "../components/AppTopNav";
import { deleteCourseById, getMyCourses } from "../services/api";

function History() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  const loadCourses = async () => {
    try {
      const result = await getMyCourses();
      setCourses(result);
    } catch (apiError) {
      console.log(apiError);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return courses.filter((c) => {
      const title = (c.content?.title || c.topic || "").toLowerCase();
      const tags = (c.content?.tags || []).join(" ").toLowerCase();
      return title.includes(q) || tags.includes(q);
    });
  }, [courses, search]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    setError("");
    try {
      await deleteCourseById(id);
      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch (apiError) {
      setError(apiError?.response?.data?.message || "Delete failed.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="min-h-screen px-4 py-5 md:px-8 md:py-8 text-gray-100">
      <div className="app-shell">
      <AppTopNav active="saved" />
      <section className="mb-6 rounded-2xl border border-white/10 bg-[#0b1020]/85 p-5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search saved courses by title or tag"
          className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 outline-none focus:border-indigo-300"
        />
      </section>
      {error && <p className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}
      <section className="rounded-2xl border border-white/10 bg-black/25 p-5">
        <h2 className="mb-4 text-lg font-semibold text-white">Saved Courses</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <div key={course._id} className="rounded-xl border border-white/10 bg-white/5 p-4">
              <button onClick={() => navigate(`/course/${course._id}`)} className="w-full text-left">
                <p className="font-medium text-white">{course.content?.title || course.topic}</p>
                <p className="mt-1 text-xs text-gray-400">{(course.content?.chapters || []).length} chapters</p>
              </button>
              <button
                onClick={() => handleDelete(course._id)}
                disabled={deletingId === course._id}
                className="mt-3 rounded-md border border-red-400/40 bg-red-500/10 px-3 py-1 text-xs text-red-200"
              >
                {deletingId === course._id ? "Deleting..." : "Delete"}
              </button>
            </div>
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}

export default History;
