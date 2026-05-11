import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import AppTopNav from "../components/AppTopNav";
import { generateNotes, getMyCourses } from "../services/api";
import { updateCredits } from "../redux/userSlice";

function Notes() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form, setForm] = useState({ topic: "", difficulty: "Beginner", chapterCount: 6 });
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [error, setError] = useState("");
  const [generatedCourses, setGeneratedCourses] = useState([]);

  const fetchCourses = async () => {
    try {
      const courses = await getMyCourses();
      setGeneratedCourses(courses);
    } catch (apiError) {
      console.log(apiError);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (!loading) {
      setProgress(0);
      setProgressText("");
      return;
    }
    let value = 0;
    const interval = setInterval(() => {
      value += Math.random() * 8;
      if (value >= 95) {
        value = 95;
        setProgressText("Finalizing course...");
        clearInterval(interval);
      } else if (value > 65) {
        setProgressText("Writing theory and chapter flow...");
      } else if (value > 35) {
        setProgressText("Generating chapters and learning outcomes...");
      } else {
        setProgressText("Analyzing topic...");
      }
      setProgress(Math.floor(value));
    }, 650);
    return () => clearInterval(interval);
  }, [loading]);

  const handleGenerateCourse = async () => {
    if (!form.topic.trim()) {
      setError("Please enter a topic.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await generateNotes({
        topic: form.topic,
        difficulty: form.difficulty,
        classLevel: form.difficulty,
        chapterCount: Number(form.chapterCount),
      });
      setProgress(100);
      setProgressText("Course generated.");
      if (typeof response.creditsLeft === "number") {
        dispatch(updateCredits(response.creditsLeft));
      }
      await fetchCourses();
      navigate(`/course/${response.noteId}`);
    } catch (apiError) {
      setError(apiError?.response?.data?.message || "Course generation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-5 md:px-8 md:py-8 text-gray-100">
      <div className="app-shell">
      <AppTopNav active="dashboard" />

      <section className="mb-6 rounded-2xl border border-white/10 bg-[#0b1020]/85 p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <input
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none focus:border-violet-300/60"
            placeholder="Enter the topic"
            value={form.topic}
            onChange={(e) => setForm((prev) => ({ ...prev, topic: e.target.value }))}
          />
          <select
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none focus:border-violet-300/60"
            value={form.difficulty}
            onChange={(e) => setForm((prev) => ({ ...prev, difficulty: e.target.value }))}
          >
            <option className="bg-slate-900">Beginner</option>
            <option className="bg-slate-900">Intermediate</option>
            <option className="bg-slate-900">Advanced</option>
          </select>
          <input
            type="number"
            min={3}
            max={12}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none focus:border-violet-300/60"
            placeholder="Number of chapters"
            value={form.chapterCount}
            onChange={(e) => setForm((prev) => ({ ...prev, chapterCount: e.target.value }))}
          />
          <button
            onClick={handleGenerateCourse}
            disabled={loading}
            className="rounded-xl bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500 px-5 py-3 font-semibold text-white shadow-[0_14px_35px_rgba(79,70,229,0.35)] disabled:opacity-60"
          >
            {loading ? "Generating..." : "Generate Course"}
          </button>
        </div>
        {loading && (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="mb-2 flex items-center justify-between text-xs text-gray-300">
              <span>{progressText}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500"
              />
            </div>
          </div>
        )}
      </section>

      {error && <p className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}

      <section className="rounded-2xl border border-white/10 bg-black/25 p-5">
        <h2 className="mb-4 text-lg font-semibold text-white">Generated Courses</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {generatedCourses.map((course) => (
            <button
              key={course._id}
              onClick={() => navigate(`/course/${course._id}`)}
              className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/10"
            >
              <p className="font-medium text-white">{course.content?.title || course.topic}</p>
              <p className="mt-1 text-xs text-gray-400">{(course.content?.chapters || []).length} chapters</p>
            </button>
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}

export default Notes;
