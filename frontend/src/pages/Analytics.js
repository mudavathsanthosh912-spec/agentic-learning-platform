import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { fetchMyClasses, fetchClassAnalytics } from "../api";

export default function Analytics() {
  const [classes, setClasses] = useState([]);
  const [selectedClassCode, setSelectedClassCode] = useState("");
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    async function load() {
      const data = await fetchMyClasses();
      const classList = Array.isArray(data) ? data : [];
      setClasses(classList);
      if (classList.length > 0) {
        setSelectedClassCode(classList[0].class_code || classList[0].code);
      }
    }
    load();
  }, []);

  useEffect(() => {
    async function loadAnalytics() {
      if (!selectedClassCode) return;
      const data = await fetchClassAnalytics(selectedClassCode);
      setAnalyticsData(data);
    }
    loadAnalytics();
  }, [selectedClassCode]);

  const data = analyticsData?.progression_data || [];

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold gradient-text mb-6">Class Analytics</h2>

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
      
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center border-t-4 border-blue-500">
          <span className="text-gray-400 text-sm tracking-wider uppercase font-bold">Total Students</span>
          <span className="text-4xl font-black text-blue-400 mt-2">{analyticsData ? analyticsData.total_students : "--"}</span>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center border-t-4 border-purple-500">
          <span className="text-gray-400 text-sm tracking-wider uppercase font-bold">Total Submissions</span>
          <span className="text-4xl font-black text-purple-400 mt-2">{analyticsData ? analyticsData.total_submissions : "--"}</span>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center border-t-4 border-green-500">
          <span className="text-gray-400 text-sm tracking-wider uppercase font-bold">Avg. Class Score</span>
          <span className="text-4xl font-black text-green-400 mt-2">{analyticsData ? analyticsData.average_score : "--"}%</span>
        </div>
      </div>

      <div className="glass-panel p-8 rounded-2xl border border-white/10 shadow-xl">
        <h3 className="text-xl font-bold mb-6 text-white text-center tracking-wider">Class Score Progression Over Time</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" />
              <XAxis dataKey="name" stroke="#a78bfa" />
              <YAxis domain={[0, 100]} stroke="#a78bfa" />
              <Tooltip 
                contentStyle={{ backgroundColor: "#1e1e2f", border: "1px solid #ffffff1a", borderRadius: "12px", color: "white" }}
                itemStyle={{ color: "#a78bfa", fontWeight: "bold" }}
              />
              <Line 
                type="monotone" 
                dataKey="avgScore" 
                stroke="#a78bfa" 
                strokeWidth={4}
                dot={{ stroke: '#a78bfa', strokeWidth: 2, r: 6, fill: "#000" }} 
                activeDot={{ r: 8 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
