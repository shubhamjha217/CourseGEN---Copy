import React from 'react'
import { motion } from "motion/react"
import img from "../assets/img1.png"
import Footer from '../components/Footer'
import { useNavigate } from 'react-router-dom'

function Home() {
  const navigate = useNavigate()
  return (
    <div className='min-h-screen overflow-hidden text-white'>
      <header className='app-shell px-4 md:px-8 pt-6 md:pt-8 flex items-center justify-between'>
        <h1 className='text-xl font-bold bg-gradient-to-r from-violet-200 to-white bg-clip-text text-transparent'>CourseGen AI</h1>
        <button
          onClick={() => navigate("/auth")}
          className='rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm text-gray-100 hover:bg-white/10'
        >
          Sign Up
        </button>
      </header>
      {/* top */}
      <section className='app-shell px-4 md:px-8 pt-12 md:pt-16 pb-12 md:pb-14 grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-20 items-center'>
        <div>
          <div className='mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-300/30 bg-indigo-500/10 px-4 py-2 text-xs text-indigo-100'>
            <span>AI Course Generation</span>
            <span className='h-1 w-1 rounded-full bg-indigo-200' />
            <span>Theory + Quiz + Tracking</span>
          </div>
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            whileHover={{ rotateX: 6, rotateY: -6 }}
            className="transform-gpu"
            style={{ transformStyle: "preserve-3d" }}
          >
            <motion.h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight
              bg-gradient-to-br from-white via-indigo-100 to-violet-200
              bg-clip-text text-transparent"
              whileHover={{ y: -4 }}
              style={{
                transform: "translateZ(40px)",
                textShadow: "0 18px 40px rgba(0,0,0,0.45)",
              }}
            >
              Build Premium <br /> AI Courses in Seconds


            </motion.h1>

            <motion.p whileHover={{ y: -2 }}
              className=' mt-6 max-w-xl text-lg
              bg-gradient-to-br from-gray-300 via-slate-400/80 to-gray-300
              bg-clip-text text-transparent'
              style={{
                transform: "translateZ(40px)",
                textShadow: "0 18px 40px rgba(0,0,0,0.45)",
              }}
            >
              Generate structured Gemini-powered courses with chapters,
              learning outcomes, and chapter-wise quiz generation in one flow.

            </motion.p>
            <div className='mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl'>
              <div className='rounded-xl border border-white/10 bg-white/5 p-3'>
                <p className='text-xl font-semibold text-white'>3-step</p>
                <p className='text-xs text-gray-300'>Generate, Study, Attempt Quiz</p>
              </div>
              <div className='rounded-xl border border-white/10 bg-white/5 p-3'>
                <p className='text-xl font-semibold text-white'>100%</p>
                <p className='text-xs text-gray-300'>AI-generated course content</p>
              </div>
            </div>

          </motion.div>

          <motion.button
            onClick={()=>navigate("/auth")}
              whileHover={{
                scale: 1.07
              }}
              whileTap={{ scale: 0.97 }}
              
              className='mt-8 w-full sm:w-auto px-8 sm:px-10 py-3 rounded-xl
                          flex items-center gap-3
                          bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500
                          border border-white/20
                          text-white font-semibold text-lg
                          shadow-[0_25px_60px_rgba(79,70,229,0.45)]'>
              
              Start Building Courses


            </motion.button>
        </div>


        <motion.div 
         initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          whileHover={{
            y: -12,
            rotateX: 8,
            rotateY: -8,
            scale: 1.05,
          }}
          className="transform-gpu"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className='overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-3 shadow-[0_24px_80px_rgba(0,0,0,0.45)]'>
            <img src={img} alt="img" 
              className='rounded-2xl'
              style={{ transform: "translateZ(35px)" }} />

          </div>

        </motion.div>

      </section>

      {/* bottom */}
      <section className='app-shell px-4 md:px-8 py-14 md:py-20'>
        <h2 className='mb-8 text-2xl font-bold text-white'>How It Works</h2>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6'>
          <Feature icon="1" title="Choose Topic" des="Enter topic, difficulty, and chapter count."/>
          <Feature icon="2" title="AI Generates" des="Gemini creates course, theory, and code examples." />
          <Feature icon="3" title="Study by Chapter" des="Open clean chapter workspace with progress tracking." />
          <Feature icon="4" title="Attempt Quiz" des="Generate and solve quiz in centered card modal." />
          <Feature icon="5" title="Save & Grow" des="Badges, saved courses, and profile journey." />
        </div>
      </section>
      <Footer/>

    </div>
  )
}

function Feature({icon , title , des}){
    return(
        <motion.div 
        whileHover={{ y: -12, rotateX: 8, rotateY: -8, scale: 1.05 }}
       transition={{ type: "spring", stiffness: 200, damping: 18 }}
        className='relative rounded-2xl p-6
        bg-gradient-to-br from-[#10172d] via-[#121a35] to-[#1a1f3d]
        backdrop-blur-2xl
        border border-white/10
        shadow-[0_30px_80px_rgba(0,0,0,0.7)]
        text-white'
         style={{ transformStyle: "preserve-3d" }}
        >
         
            <div className='relative z-10' style={{ transform: "translateZ(30px)" }}>
                 <div className="text-4xl mb-3">{icon}</div>
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-gray-300 text-sm leading-relaxed">{des}</p>

            </div>
          


        </motion.div>
    )
}

export default Home
