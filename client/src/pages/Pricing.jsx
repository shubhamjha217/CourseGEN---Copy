import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from "motion/react"
import axios from 'axios';
import { serverUrl } from '../App';
import AppTopNav from '../components/AppTopNav';
function Pricing() {
  const navigate = useNavigate()
  const [selectedPrice, setSelectedPrice] = useState(null);
  const [paying, setPaying] = useState(false);
const [payingAmount, setPayingAmount] = useState(null);

const handlePaying = async (amount) => {
  try {
    setPayingAmount(amount)
    setPaying(true)
    const result = await axios.post(serverUrl + "/api/credit/order" , {amount} , {withCredentials:true})

    if(result.data.url){
      window.location.href = result.data.url
    }

        setPaying(false)



  } catch (error) {
        setPaying(false)
        console.log(error)
  }
}
  return (
    <div className='min-h-screen px-4 py-5 md:px-8 md:py-8 text-gray-100'>
      <div className='app-shell'>
      <AppTopNav />
      <button
        onClick={()=>navigate("/dashboard")}
        className='mb-6 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm text-gray-200 hover:bg-white/10'
      >
        Back to Dashboard
      </button>

      <motion.div 
      initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-indigo-100 to-violet-200 bg-clip-text text-transparent">Buy Credits</h1>
        <p className="text-gray-300 mt-2">
          Choose a plan that fits your study needs
        </p>

      </motion.div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>

        <PricingCard 
        title="Starter"
          price="₹100"
          amount={100}
          credits="50 Credits"
          description="Perfect for quick revisions"
          features={[
            "Generate AI notes",
            "Exam-focused answers",
            "Diagram & charts support",
            "Fast generation"
          ]}
          selectedPrice={selectedPrice}
          setSelectedPrice={setSelectedPrice}
          onBuy={handlePaying}
          paying={paying}
          payingAmount={payingAmount}
         />


          <PricingCard
          popular
          title="Popular"
          price="₹200"
          amount={200}
          credits="120 Credits"
          description="Best value for students"
          features={[
            "All Starter features",
            "More credits per ₹",
            "Revision mode access",
            "Priority AI response"
          ]}
          selectedPrice={selectedPrice}
          setSelectedPrice={setSelectedPrice}
          onBuy={handlePaying}
          paying={paying}
          payingAmount={payingAmount}
        />

        <PricingCard
          title="Pro Learner"
          price="₹500"
          amount={500}
          credits="300 Credits"
          description="For serious exam preparation"
          features={[
            "Maximum credit value",
            "Unlimited revisions",
            "Charts & diagrams",
            "Ideal for full syllabus"
          ]}
          selectedPrice={selectedPrice}
          setSelectedPrice={setSelectedPrice}
          onBuy={handlePaying}
          paying={paying}
          payingAmount={payingAmount}
        />

      </div>

      </div>
    </div>
  )
}


function PricingCard({
  title,
  price,
  amount,
  credits,
  description,
  features,
  popular,
  selectedPrice,
  setSelectedPrice,
  onBuy,
  paying,
  payingAmount
}){

    const isSelected = selectedPrice === amount;
const isPayingThisCard = paying && payingAmount === amount;
return(
  
  <motion.div  
  onClick={()=>setSelectedPrice(amount)}
  whileHover={{ y: -4 }}
      className={`
        relative cursor-pointer
        rounded-2xl p-6
        bg-gradient-to-br from-[#101427]/95 via-[#151d3a]/90 to-[#1f2750]/90
        shadow-[0_20px_55px_rgba(0,0,0,0.45)]
        border transition
        ${isSelected
          ? "border-indigo-300/70 ring-2 ring-indigo-400/30"
          : popular
          ? "border-indigo-400/50"
          : "border-white/10"}
      `}>
       {popular && !isSelected && <span className='absolute top-4 right-4 text-xs px-2 py-1 rounded bg-indigo-500/90 text-white'>Popular</span>}

      {isSelected && <span className='absolute top-4 right-4 text-xs px-2 py-1 rounded bg-indigo-300 text-indigo-950 font-semibold'>
        Selected
       </span>}


       <h2 className='text-xl font-semibold text-white'>{title}</h2>
       <p className='text-sm text-gray-300 mt-1'>{description}</p>

       <div className='mt-4'>
        <p className="text-3xl font-bold text-white">{price}</p>
        <p className="text-sm text-indigo-200">{credits}</p>
       </div>
        <button 
        disabled={isPayingThisCard}

        onClick={(e)=>{
          e.stopPropagation();
          onBuy(amount)
        }}
        className={`
          w-full mt-5 py-2 rounded-lg font-medium transition
          ${isPayingThisCard
            ? "bg-gray-400/30 text-gray-300 cursor-not-allowed"
            : isSelected
            ? "bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500 text-white"
            : "bg-white/10 text-white hover:bg-white/20"}
        `}>
{isPayingThisCard ? "Redirecting..." : "Buy Now"}
        </button>

        <ul className='mt-5 space-y-2 text-sm text-gray-300'>
          {features.map((f, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-emerald-300">✓</span>
            {f}
          </li>
        ))}
        </ul>

  </motion.div>
)
}

export default Pricing
