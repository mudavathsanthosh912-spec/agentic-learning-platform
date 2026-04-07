import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { submitSurvey } from "../api";

export default function Survey() {
  const navigate = useNavigate();
  const [style, setStyle] = useState("");

  const handleSubmit = async () => {
    if (!style) return alert("Please select a teaching style.");
    
    // Send to /survey backend
    const res = await submitSurvey(style);
    if (!res.error) {
      alert("Survey submitted! Your Agent is now personalized to your teaching style.");
      navigate("/");
    } else {
      alert("Failed to submit survey.");
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-[#0d1117] p-6">
      <div className="glass-panel p-8 rounded-3xl max-w-xl w-full">
        <h2 className="text-3xl font-black gradient-text mb-2 text-center">Welcome, Professor!</h2>
        <p className="text-gray-400 text-center mb-8">Before you begin, let's tailor the Intelligent Agent strictly to your pedagogical approach.</p>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold tracking-wider text-gray-300 mb-3 uppercase">
              Primary Teaching Approach
            </label>
            <select 
              value={style} 
              onChange={(e) => setStyle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500 transition text-white"
            >
              <option value="" disabled className="bg-[#0d1117] text-white">Select an approach...</option>
              <option value="socratic" className="bg-[#0d1117] text-white">Socratic (Question-driven)</option>
              <option value="practical" className="bg-[#0d1117] text-white">Practical / Project-based</option>
              <option value="theoretical" className="bg-[#0d1117] text-white">Theoretical & Deep Concepts</option>
              <option value="interactive" className="bg-[#0d1117] text-white">Highly Interactive Media</option>
            </select>
          </div>
          
          <button 
            onClick={handleSubmit}
            className="w-full bg-purple-600 hover:bg-purple-500 transition py-4 rounded-xl font-bold shadow-lg shadow-purple-500/30 text-lg mt-4"
          >
            Personalize Agent & Continue
          </button>
        </div>
      </div>
    </div>
  );
}
