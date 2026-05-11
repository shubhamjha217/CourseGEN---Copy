import React, { useState } from 'react'
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from 'firebase/auth';
import { auth, provider } from '../utils/firebase';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginWithEmail, loginWithGoogleBackend, signupWithEmail } from '../services/api';
function Auth() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleAuth = async () => {
    
    try {
      setLoading(true)
      setError("")
      const response = await signInWithPopup(auth,provider)
      const User = response.user
      const name = User.displayName || "User"
      const email = User.email
      if (!email) throw new Error("No email found on selected Google account");
      await loginWithGoogleBackend({ name, email }, dispatch)
      navigate("/dashboard")
    } catch (error) {
      console.log(error)
      setError("Google sign-in failed.")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setLoading(true);
      if (mode === "signup") {
        await signupWithEmail(form, dispatch);
      } else {
        await loginWithEmail({ email: form.email, password: form.password }, dispatch);
      }
      navigate("/dashboard");
    } catch (apiError) {
      setError(apiError?.response?.data?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-[#060916] px-6 py-10 text-white'>
      <div className='mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-gradient-to-br from-[#101428] via-[#141b36] to-[#1b2347] p-5 sm:p-7 shadow-[0_30px_80px_rgba(0,0,0,0.5)]'>
        <h1 className='text-2xl font-bold bg-gradient-to-r from-white via-indigo-100 to-violet-200 bg-clip-text text-transparent'>
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </h1>
        <p className='mt-1 text-sm text-gray-300'>
          {mode === "signup" ? "Sign up with name, email and password." : "Log in to continue learning."}
        </p>

        <div className='mt-5 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-white/5 p-1'>
          <button onClick={() => setMode("login")} className={`rounded-lg px-3 py-2 text-sm ${mode === "login" ? "bg-indigo-500/30 text-indigo-100" : "text-gray-300"}`}>Login</button>
          <button onClick={() => setMode("signup")} className={`rounded-lg px-3 py-2 text-sm ${mode === "signup" ? "bg-indigo-500/30 text-indigo-100" : "text-gray-300"}`}>Sign Up</button>
        </div>

        <form onSubmit={handleSubmit} className='mt-5 space-y-3'>
          {mode === "signup" && (
            <input
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder='Name'
              className='w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none focus:border-indigo-300/60'
            />
          )}
          <input
            type='email'
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            placeholder='Email'
            className='w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none focus:border-indigo-300/60'
          />
          <input
            type='password'
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            placeholder='Password'
            className='w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none focus:border-indigo-300/60'
          />
          <button
            type='submit'
            disabled={loading}
            className='w-full rounded-xl bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500 px-4 py-3 font-semibold'
          >
            {loading ? "Please wait..." : (mode === "signup" ? "Create Account" : "Login")}
          </button>
        </form>

        <div className='my-4 flex items-center gap-3 text-xs text-gray-400'>
          <div className='h-px flex-1 bg-white/10' />
          <span>or</span>
          <div className='h-px flex-1 bg-white/10' />
        </div>

        <button
          onClick={handleGoogleAuth}
          disabled={loading}
          className='w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 font-semibold text-gray-100 hover:bg-white/10'
        >
          <span className='inline-flex items-center gap-2'>
            <FcGoogle size={20}/>
            Continue with Google
          </span>
        </button>
        <p className='mt-4 text-center text-xs text-gray-400'>New users start with 100 credits.</p>
        {error && <p className='mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200'>{error}</p>}
      </div>
    </div>
  )
}

export default Auth
