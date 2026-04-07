import { useState, useEffect } from "react";
import { fetchMyClasses, askDoubt, viewMyDoubts, viewProfessorDoubts, answerDoubt } from "../api";
export default function Doubts() {
  const [classes, setClasses] = useState([]);
  const [selectedClassCode, setSelectedClassCode] = useState("");
  const [doubts, setDoubts] = useState([]);
  const [inputText, setInputText] = useState("");
  
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : { role: "student" };

  useEffect(() => {
    async function loadClasses() {
      const data = await fetchMyClasses();
      const classList = Array.isArray(data) ? data : [];
      setClasses(classList);
      if (classList.length > 0) {
        setSelectedClassCode(classList[0].class_code || classList[0].code);
      }
    }
    loadClasses();
  }, []);

  useEffect(() => {
    loadDoubts();
  }, [selectedClassCode]);

  async function loadDoubts() {
    if (!selectedClassCode) return;
    let data;
    if (user?.role?.toLowerCase() === "professor") {
      data = await viewProfessorDoubts(selectedClassCode);
    } else {
      data = await viewMyDoubts(selectedClassCode);
    }
    setDoubts(Array.isArray(data) ? data : []);
  }

  const handleSendOrAnswer = async (doubtId = null) => {
    if (!inputText) return;
    
    if (user?.role?.toLowerCase() === "student") {
      await askDoubt(selectedClassCode, inputText);
    } else if (user?.role?.toLowerCase() === "professor" && doubtId) {
      await answerDoubt(doubtId, inputText);
    }
    
    setInputText("");
    loadDoubts();
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold gradient-text mb-6">Doubt Clarification Forum</h2>
      
      {classes.length > 0 && (
        <div className="mb-6 max-w-md">
          <label className="block text-sm text-gray-400 mb-2">Select Classroom</label>
          <select 
            value={selectedClassCode} 
            onChange={e => setSelectedClassCode(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500 transition text-gray-200"
          >
            <option value="" disabled className="bg-gray-800">Choose a class...</option>
            {classes.map((cls, i) => (
              <option key={i} value={cls.class_code || cls.code} className="bg-gray-800 text-white">
                {cls.name} ({cls.class_code || cls.code})
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="glass-panel p-6 rounded-2xl h-[60vh] flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {doubts.length === 0 ? (
            <p className="text-gray-400 mt-4">No doubts found.</p>
          ) : (
            doubts.map(d => (
              <div key={d.id} className="bg-white/5 p-4 rounded-xl border border-white/10 flex flex-col gap-2">
                <div>
                  <span className="text-xs text-blue-400 font-bold tracking-wider">STUDENT {d.student_id}</span>
                  <p className="mt-1">{d.question}</p>
                </div>
                
                {d.answer ? (
                  <div className="bg-purple-900/40 p-4 rounded-xl border border-purple-500/20 self-end ml-auto w-3/4 mt-2">
                    <span className="text-xs text-purple-400 font-bold tracking-wider">PROFESSOR RESPONSE</span>
                    <p className="mt-1">{d.answer}</p>
                  </div>
                ) : (
                  user?.role?.toLowerCase() === "professor" && (
                    <div className="mt-2 flex gap-2">
                      <input 
                        className="flex-1 bg-black/20 border border-white/10 rounded-xl px-3 py-2 outline-none focus:border-purple-500 text-sm" 
                        placeholder="Type answer here..."
                        onChange={(e) => setInputText(e.target.value)}
                      />
                      <button 
                        onClick={() => handleSendOrAnswer(d.id)}
                        className="bg-purple-600 hover:bg-purple-500 transition px-4 py-2 rounded-xl font-medium text-sm shadow-lg"
                      >
                        Answer
                      </button>
                    </div>
                  )
                )}
              </div>
            ))
          )}
        </div>
        
        {user?.role?.toLowerCase() === "student" && (
          <div className="mt-4 flex gap-2 pt-4 border-t border-white/10">
            <input 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition" 
              placeholder="Ask a new doubt to your professor..." 
            />
            <button 
              onClick={() => handleSendOrAnswer()}
              className="bg-blue-600 hover:bg-blue-500 transition px-6 py-3 rounded-xl font-medium shadow-lg shadow-blue-500/30"
            >
              Ask
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
