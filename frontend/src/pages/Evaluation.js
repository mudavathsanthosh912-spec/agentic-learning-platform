import { useState, useEffect } from "react";
import { fetchMyClasses, viewSubmissions, evaluateSubmission } from "../api";

export default function Evaluation() {
  const [classes, setClasses] = useState([]);
  const [selectedClassCode, setSelectedClassCode] = useState("");
  const [submissions, setSubmissions] = useState([]);
  const [evaluatingId, setEvaluatingId] = useState(null);

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    if (selectedClassCode) {
      loadSubmissions(selectedClassCode);
    } else {
      setSubmissions([]);
    }
  }, [selectedClassCode]);

  async function loadClasses() {
    const data = await fetchMyClasses();
    const classList = Array.isArray(data) ? data : [];
    setClasses(classList);
    if (classList.length > 0) {
      setSelectedClassCode(classList[0].class_code || classList[0].code);
    }
  }

  async function loadSubmissions(classCode) {
    const data = await viewSubmissions(classCode);
    setSubmissions(Array.isArray(data) ? data : []);
  }

  const handleEvaluate = async (subId) => {
    setEvaluatingId(subId);
    const result = await evaluateSubmission(subId);
    if (result) {
      alert(`Evaluation Complete!\nMarks: ${result.marks}\nFeedback: ${result.feedback}`);
      loadSubmissions(selectedClassCode); // Reload to show updated marks/feedback
    } else {
      alert("Evaluation failed.");
    }
    setEvaluatingId(null);
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold gradient-text mb-6">Agentic Evaluation</h2>
      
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

      <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-purple-500">
        <h3 className="text-xl font-semibold mb-2">Student Submissions</h3>
        
        {submissions.length === 0 ? (
          <p className="text-gray-400 mt-4">No submissions found for this class.</p>
        ) : (
          <div className="space-y-4 mt-4">
            {submissions.map((sub) => (
              <div key={sub.id} className="bg-white/5 p-5 rounded-xl border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <p className="font-bold text-lg text-white">{sub.filename}</p>
                  <p className="text-sm text-gray-400 mb-2">Submitted by Student ID: {sub.student_id}</p>
                  
                  {sub.marks !== null ? (
                    <div className="mt-2 bg-green-500/10 border border-green-500/20 p-3 rounded-lg">
                      <p className="font-semibold text-green-400">Marks: {sub.marks}</p>
                      <p className="text-sm text-gray-300 mt-1 italic">"{sub.feedback}"</p>
                    </div>
                  ) : (
                    <p className="text-sm text-orange-400 font-medium">Pending Evaluation</p>
                  )}
                </div>
                
                <button 
                  onClick={() => handleEvaluate(sub.id)}
                  disabled={evaluatingId === sub.id}
                  className={`px-6 py-2 rounded-xl font-medium shadow-lg transition-all whitespace-nowrap ${
                    evaluatingId === sub.id 
                      ? "bg-gray-500 cursor-not-allowed" 
                      : "bg-purple-600 hover:bg-purple-500 shadow-purple-500/30"
                  }`}
                >
                  {evaluatingId === sub.id ? "Evaluating..." : (sub.marks !== null ? "Re-Evaluate Agent" : "Run Agent Evaluation")}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
