import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AppTopNav from "../components/AppTopNav";
import { serverUrl } from "../App";
import { setUserData } from "../redux/userSlice";
import { getMyCourses } from "../services/api";

const completedCoursesKey = (email) => `completed-courses:${email || "user"}`;

function Profile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const load = async () => {
      const result = await getMyCourses();
      setCourses(result);
    };
    load();
  }, []);

  const completedCourseIds = useMemo(() => {
    const raw = localStorage.getItem(completedCoursesKey(userData?.email));
    return raw ? JSON.parse(raw) : [];
  }, [userData?.email]);

  const completedCourses = useMemo(
    () => courses.filter((course) => completedCourseIds.includes(course._id)),
    [courses, completedCourseIds]
  );

  const handleLogout = async () => {
    await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true });
    dispatch(setUserData(null));
    navigate("/auth");
  };

  const isEmailUser = userData?.authProvider === "email";

  return (
    <div className="min-h-screen px-4 py-5 md:px-8 md:py-8 text-gray-100">
      <div className="app-shell">
      <AppTopNav active="profile" />
      <section className="mb-6 rounded-2xl border border-white/10 bg-[#0b1020]/85 p-6">
        <h2 className="text-2xl font-bold text-white">{userData?.name}</h2>
        <p className="mt-1 text-sm text-gray-300">{userData?.email}</p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-gray-300">Earned Badges</p>
            <p className="text-2xl font-semibold text-white">{(userData?.badges || []).length}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-gray-300">Generated Courses</p>
            <p className="text-2xl font-semibold text-white">{courses.length}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-gray-300">Completed Courses</p>
            <p className="text-2xl font-semibold text-white">{completedCourses.length}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={handleLogout} className="rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-2 text-sm text-red-200">Sign Out</button>
          <button
            disabled={!isEmailUser}
            className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm text-gray-200 disabled:opacity-50"
          >
            Reset Password
          </button>
        </div>
        {!isEmailUser && <p className="mt-2 text-xs text-gray-400">Reset password is available for email/password users.</p>}
      </section>

      <section className="mb-6 rounded-2xl border border-white/10 bg-black/25 p-5">
        <h3 className="mb-3 text-lg font-semibold text-white">Earned Badges</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(userData?.badges || []).map((badge) => (
            <div key={badge} className="rounded-xl border border-emerald-300/40 bg-emerald-500/10 p-3 text-center text-sm text-emerald-200">
              🏅 {badge}
            </div>
          ))}
          {(userData?.badges || []).length === 0 && <p className="text-sm text-gray-400">No badges yet.</p>}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-black/25 p-5">
        <h3 className="mb-3 text-lg font-semibold text-white">Completed Courses</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {completedCourses.map((course) => (
            <button
              key={course._id}
              onClick={() => navigate(`/course/${course._id}`)}
              className="rounded-xl border border-white/10 bg-white/5 p-4 text-left"
            >
              <p className="font-medium text-white">{course.content?.title || course.topic}</p>
              <p className="mt-1 text-xs text-gray-400">{(course.content?.chapters || []).length} chapters</p>
            </button>
          ))}
          {completedCourses.length === 0 && <p className="text-sm text-gray-400">No completed courses yet.</p>}
        </div>
      </section>
      </div>
    </div>
  );
}

export default Profile;
