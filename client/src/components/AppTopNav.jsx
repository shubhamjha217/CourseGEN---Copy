import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

function AppTopNav({ active = "dashboard" }) {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const credits = userData?.credits ?? 0;

  const getClass = (key) =>
    active === key
      ? "whitespace-nowrap rounded-lg border border-indigo-300/50 bg-indigo-500/20 px-3 md:px-4 py-2 text-xs md:text-sm text-indigo-100"
      : "whitespace-nowrap rounded-lg border border-white/20 bg-white/5 px-3 md:px-4 py-2 text-xs md:text-sm text-gray-200 hover:bg-white/10";

  return (
    <header className="mb-6 rounded-2xl border border-white/10 bg-gradient-to-r from-[#111428]/95 via-[#0f1735]/95 to-[#111428]/95 p-4 md:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div onClick={() => navigate("/")} className="cursor-pointer">
          <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-violet-200 via-indigo-100 to-white bg-clip-text text-transparent">
            CourseGen AI
          </h1>
          <p className="text-xs md:text-sm text-gray-300">Premium AI course workspace</p>
        </div>
        <div className="flex w-full md:w-auto items-center gap-2 overflow-x-auto pb-1">
          <button onClick={() => navigate("/dashboard")} className={getClass("dashboard")}>Dashboard</button>
          <button onClick={() => navigate("/saved-courses")} className={getClass("saved")}>Saved Courses</button>
          <button onClick={() => navigate("/profile")} className={getClass("profile")}>Profile</button>
          <button onClick={() => navigate("/pricing")} className="rounded-full border border-violet-300/30 bg-violet-500/10 px-4 py-2 text-sm text-white">
            Credits: {credits}
          </button>
        </div>
      </div>
    </header>
  );
}

export default AppTopNav;
