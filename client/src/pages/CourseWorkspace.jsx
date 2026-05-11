import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import AppTopNav from "../components/AppTopNav";
import { generateChapterQuiz, getCourseById, persistUserBadges } from "../services/api";
import { updateBadges, updateCredits } from "../redux/userSlice";

const progressKey = (email, courseId) => `course-progress:${email || "user"}:${courseId}`;
const completedCoursesKey = (email) => `completed-courses:${email || "user"}`;

function CourseWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);
  const persistedBadgeIds = userData?.badges || [];

  const [course, setCourse] = useState(null);
  const [activeChapter, setActiveChapter] = useState("");
  const [completedChapters, setCompletedChapters] = useState([]);
  const [quizState, setQuizState] = useState({});
  const [quizModal, setQuizModal] = useState({ open: false, chapterTitle: "" });
  const [quizLoading, setQuizLoading] = useState("");
  const [copyState, setCopyState] = useState("");

  useEffect(() => {
    const load = async () => {
      const result = await getCourseById(id);
      setCourse(result.content);
      setActiveChapter(result.content?.chapters?.[0]?.title || "");
      const raw = localStorage.getItem(progressKey(userData?.email, id));
      if (raw) setCompletedChapters(JSON.parse(raw));
    };
    load();
  }, [id, userData?.email]);

  useEffect(() => {
    localStorage.setItem(progressKey(userData?.email, id), JSON.stringify(completedChapters));
  }, [completedChapters, id, userData?.email]);

  const chapters = course?.chapters || [];
  const currentChapter = chapters.find((c) => c.title === activeChapter) || chapters[0];
  const completedCount = completedChapters.length;
  const progress = chapters.length ? Math.round((completedCount / chapters.length) * 100) : 0;
  const submittedQuizCount = Object.values(quizState).filter((q) => q?.submitted).length;

  const badges = useMemo(() => ([
    { id: "starter", title: "Course Starter", unlocked: true },
    { id: "theory_master", title: "Theory Master", unlocked: chapters.length > 0 && completedCount === chapters.length },
    { id: "quiz_challenger", title: "Quiz Challenger", unlocked: submittedQuizCount > 0 },
    { id: "consistent_learner", title: "Consistent Learner", unlocked: progress >= 50 },
  ]), [chapters.length, completedCount, submittedQuizCount, progress]);

  useEffect(() => {
    const sync = async () => {
      if (!userData) return;
      const unlocked = badges.filter((b) => b.unlocked).map((b) => b.id);
      const newBadges = unlocked.filter((idItem) => !persistedBadgeIds.includes(idItem));
      if (!newBadges.length) return;
      const result = await persistUserBadges(newBadges);
      dispatch(updateBadges(result.badges || []));
    };
    sync();
  }, [badges, dispatch, persistedBadgeIds, userData]);

  useEffect(() => {
    if (chapters.length > 0 && completedCount === chapters.length) {
      const raw = localStorage.getItem(completedCoursesKey(userData?.email));
      const parsed = raw ? JSON.parse(raw) : [];
      if (!parsed.includes(id)) {
        localStorage.setItem(completedCoursesKey(userData?.email), JSON.stringify([...parsed, id]));
      }
    }
  }, [chapters.length, completedCount, id, userData?.email]);

  const toggleComplete = (title) => {
    setCompletedChapters((prev) => {
      if (prev.includes(title)) return prev.filter((item) => item !== title);
      return [...prev, title];
    });
  };

  const openQuiz = async () => {
    if (!currentChapter) return;
    if (!Array.isArray(currentChapter.quiz) || currentChapter.quiz.length === 0) {
      setQuizLoading(currentChapter.title);
      const response = await generateChapterQuiz({ courseId: id, chapterTitle: currentChapter.title });
      setCourse((prev) => ({
        ...prev,
        chapters: prev.chapters.map((c) => c.title === currentChapter.title ? { ...c, quiz: response.quiz } : c),
      }));
      if (typeof response.creditsLeft === "number") dispatch(updateCredits(response.creditsLeft));
      setQuizLoading("");
    }
    const questions = (currentChapter.quiz && currentChapter.quiz.length) ? currentChapter.quiz : (course?.chapters.find((c) => c.title === currentChapter.title)?.quiz || []);
    const size = questions.length || 6;
    setQuizState((prev) => ({
      ...prev,
      [currentChapter.title]: prev[currentChapter.title] || {
        selectedAnswers: Array(size).fill(null),
        submitted: false,
        revealAnswers: false,
        score: null,
        retryWrongOnly: false,
      },
    }));
    setQuizModal({ open: true, chapterTitle: currentChapter.title });
  };

  const chapterQuiz = course?.chapters?.find((c) => c.title === quizModal.chapterTitle)?.quiz || [];
  const state = quizState[quizModal.chapterTitle] || {};

  const selectOption = (qIndex, optionIndex) => {
    if (state.submitted) return;
    setQuizState((prev) => {
      const selected = [...(prev[quizModal.chapterTitle]?.selectedAnswers || Array(chapterQuiz.length).fill(null))];
      selected[qIndex] = optionIndex;
      return {
        ...prev,
        [quizModal.chapterTitle]: { ...prev[quizModal.chapterTitle], selectedAnswers: selected },
      };
    });
  };

  const submitQuiz = () => {
    const score = chapterQuiz.reduce((acc, q, idx) => state.selectedAnswers?.[idx] === q.answerIndex ? acc + 1 : acc, 0);
    setQuizState((prev) => ({
      ...prev,
      [quizModal.chapterTitle]: { ...prev[quizModal.chapterTitle], submitted: true, score },
    }));
  };

  const retryWrong = () => {
    const next = [...(state.selectedAnswers || [])];
    chapterQuiz.forEach((q, i) => {
      if (next[i] === q.answerIndex) next[i] = null;
    });
    setQuizState((prev) => ({
      ...prev,
      [quizModal.chapterTitle]: { ...prev[quizModal.chapterTitle], selectedAnswers: next, submitted: false, revealAnswers: false, score: null, retryWrongOnly: true },
    }));
  };

  const copySnippet = async (snippet, index) => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopyState(`copied-${index}`);
      setTimeout(() => setCopyState(""), 1200);
    } catch (error) {
      console.log(error);
    }
  };

  if (!course) {
    return <div className="min-h-screen p-8 text-gray-300">Loading workspace...</div>;
  }

  const currentCode = Array.isArray(currentChapter?.codeExamples) ? currentChapter.codeExamples : [];

  return (
    <div className="min-h-screen px-4 py-5 md:px-8 md:py-8 text-gray-100">
      <div className="app-shell">
      <AppTopNav />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3 rounded-2xl border border-white/10 bg-[#0b1020]/85 p-4">
          <h3 className="mb-3 font-semibold text-white">Chapters</h3>
          <div className="space-y-2">
            {chapters.map((chapter, index) => {
              const completed = completedChapters.includes(chapter.title);
              return (
                <button
                  key={chapter.title}
                  onClick={() => setActiveChapter(chapter.title)}
                  className={`w-full rounded-xl border p-3 text-left text-sm ${
                    activeChapter === chapter.title
                      ? "border-indigo-300/60 bg-indigo-500/15"
                      : "border-white/10 bg-white/5"
                  }`}
                >
                  {index + 1}. {chapter.title} {completed ? "✅" : ""}
                </button>
              );
            })}
          </div>
        </aside>

        <main className="lg:col-span-9 space-y-5">
          <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
            <h2 className="text-2xl font-bold text-white">{course.title}</h2>
            <p className="mt-2 text-sm text-gray-300">{course.overview}</p>
            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>Progress</span>
                <span>{completedCount}/{chapters.length} chapters</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              {badges.map((b) => {
                const unlocked = b.unlocked || persistedBadgeIds.includes(b.id);
                return (
                  <div key={b.id} className={`rounded-lg border p-3 text-center text-xs ${unlocked ? "border-emerald-300/40 bg-emerald-500/10 text-emerald-200" : "border-white/10 bg-white/5 text-gray-300"}`}>
                    <p>{unlocked ? "🏅" : "🔒"}</p>
                    <p className="mt-1">{b.title}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {currentChapter && (
            <div className="rounded-2xl border border-white/10 bg-[#0f162f]/90 p-5">
              <h3 className="text-xl font-semibold text-white">{currentChapter.title}</h3>
              <p className="mt-1 text-sm text-gray-300">{currentChapter.summary}</p>
              <div className="mt-4 rounded-xl border border-indigo-300/20 bg-slate-900/70 p-4">
                <p className="whitespace-pre-line text-sm leading-7 text-gray-200">{currentChapter.theory || "No theory available."}</p>
                {currentCode.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {currentCode.map((snippet, index) => (
                      <div key={`${currentChapter.title}-snippet-${index}`} className="rounded-lg border border-cyan-300/20 bg-black/40 p-3">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs text-cyan-200">Code Example {index + 1}</span>
                          <button onClick={() => copySnippet(snippet, index)} className="rounded border border-white/20 px-2 py-1 text-xs text-gray-200">
                            {copyState === `copied-${index}` ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <pre className="overflow-x-auto text-xs text-cyan-100"><code>{snippet}</code></pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => toggleComplete(currentChapter.title)} className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">
                  {completedChapters.includes(currentChapter.title) ? "Marked Complete" : "Mark as Completed"}
                </button>
                <button onClick={openQuiz} disabled={quizLoading === currentChapter.title} className="rounded-lg border border-amber-300/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-100">
                  {quizLoading === currentChapter.title ? "Generating Quiz..." : "Generate / Open Quiz"}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <AnimatePresence>
        {quizModal.open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-amber-200/30 bg-[#16120a] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-amber-100">Quiz: {quizModal.chapterTitle}</h3>
                <button onClick={() => setQuizModal({ open: false, chapterTitle: "" })} className="rounded border border-white/20 px-3 py-1 text-sm">Close</button>
              </div>
              {state.submitted && <p className="mb-3 rounded border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">Score: {state.score}/{chapterQuiz.length}</p>}
              <div className="space-y-4">
                {chapterQuiz.map((q, i) => (
                  (state.retryWrongOnly && state.selectedAnswers?.[i] === q.answerIndex) ? null : (
                    <div key={`${q.question}-${i}`} className="rounded-xl border border-amber-100/20 bg-[#221a0f] p-4">
                      <p className="text-sm font-medium text-amber-50">{i + 1}. {q.question}</p>
                      <ul className="mt-3 space-y-2 text-sm text-gray-300">
                        {(q.options || []).map((option, optionIndex) => (
                          <li key={`${option}-${optionIndex}`}>
                            <button
                              type="button"
                              disabled={state.submitted}
                              onClick={() => selectOption(i, optionIndex)}
                              className={`w-full rounded-md border px-3 py-2 text-left ${state.selectedAnswers?.[i] === optionIndex ? "border-indigo-300 bg-indigo-500/15 text-indigo-100" : "border-white/10 bg-black/20"}`}
                            >
                              {String.fromCharCode(65 + optionIndex)}. {option}
                            </button>
                          </li>
                        ))}
                      </ul>
                      {state.revealAnswers && <p className="mt-2 text-xs text-gray-300">Correct: {String.fromCharCode(65 + q.answerIndex)} | {q.explanation}</p>}
                    </div>
                  )
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={submitQuiz} disabled={state.submitted} className="rounded-lg border border-indigo-300/40 bg-indigo-500/15 px-4 py-2 text-sm text-indigo-100">Submit Quiz</button>
                <button onClick={() => setQuizState((prev) => ({ ...prev, [quizModal.chapterTitle]: { ...prev[quizModal.chapterTitle], revealAnswers: true } }))} disabled={!state.submitted} className="rounded-lg border border-emerald-300/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">Verify Answers</button>
                <button onClick={retryWrong} disabled={!state.submitted} className="rounded-lg border border-amber-300/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-200">Retry Wrong</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

export default CourseWorkspace;
