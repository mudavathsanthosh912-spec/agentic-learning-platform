import { useEffect, useState } from "react";
import { fetchLeaderboard, fetchMyClasses } from "../api";

export default function Leaderboard() {
  const [board, setBoard] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClassCode, setSelectedClassCode] = useState("");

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
    async function loadData() {
      if (!selectedClassCode) return;
      const data = await fetchLeaderboard(selectedClassCode);
      
      const realData = data.leaderboard || [];
      if (realData.length > 0) {
        setBoard(realData);
      } else {
        setBoard([]);
      }
    }
    loadData();
  }, [selectedClassCode]);

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold gradient-text mb-6">Class Leaderboard</h2>
      
      <div className="glass-panel p-6 rounded-2xl max-w-xl mb-8 border-l-4 border-l-yellow-500">
        <label className="block text-sm text-gray-400 mb-2">Select Classroom Scope</label>
        {classes.length > 0 ? (
           <select 
              value={selectedClassCode} 
              onChange={e => setSelectedClassCode(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-yellow-500 transition text-gray-200"
           >
              {classes.map((cls, i) => (
                 <option key={i} value={cls.class_code || cls.code} className="bg-gray-800 text-white">
                    {cls.name} ({cls.class_code || cls.code})
                 </option>
              ))}
           </select>
        ) : (
           <p className="text-orange-400">Join a class first to view its leaderboard.</p>
        )}
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden max-w-4xl shadow-2xl">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/10 uppercase text-xs tracking-wider text-gray-400">
            <tr>
              <th className="p-4 w-24">Rank</th>
              <th className="p-4">Student Record</th>
              <th className="p-4 text-right pr-8">Accumulated Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {board.length === 0 && (
               <tr>
                  <td colSpan="3" className="p-8 text-center text-gray-400">
                     No progress logged in this class yet. Complete Quizzes or Assignments to earn points!
                  </td>
               </tr>
            )}
            
            {board.map((row, index) => {
              let rankColor = "text-gray-300";
              if (index === 0) rankColor = "text-yellow-400 font-extrabold text-lg scale-110";
              else if (index === 1) rankColor = "text-gray-300 text-base font-bold";
              else if (index === 2) rankColor = "text-orange-400 text-base font-bold";
              
              return (
                <tr key={index} className="hover:bg-white/10 transition group">
                  <td className={`p-4 pl-6 ${rankColor} transition-transform`}>
                     #{index + 1} {index === 0 && '👑'}
                  </td>
                  <td className={`p-4 ${index === 0 ? 'text-white font-bold' : ''}`}>{row.student_name || `Student #${row.student_id}`}</td>
                  <td className="p-4 font-bold text-green-400 text-right pr-8 font-mono text-lg">{row.total_score} pts</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
