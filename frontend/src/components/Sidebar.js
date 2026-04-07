import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

export default function Sidebar() {
  const user = JSON.parse(localStorage.getItem("user"));
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? "bg-white/10 border-l-4 border-blue-500 text-white" : "text-gray-400 hover:text-white hover:bg-white/5 border-l-4 border-transparent";

  const navVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i) => ({
      opacity: 1, x: 0, transition: { delay: i * 0.1, duration: 0.3 }
    }),
  };

  return (
    <motion.div 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: "spring", bounce: 0, duration: 0.8 }}
      className="w-72 bg-white/5 backdrop-blur-3xl border-r border-white/10 flex flex-col h-full sticky top-0 z-50 shadow-2xl overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-purple-500/5 pointer-events-none"></div>
      <div className="p-8 pb-4 relative z-10">
        <h1 className="text-3xl font-black tracking-tight gradient-text">
          AgenticLearn
        </h1>
        <div className="mt-2 text-xs uppercase tracking-wider text-blue-500/80 font-bold">
          {user?.role === "professor" ? "Professor Portal" : "Student Portal"}
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-3 overflow-y-auto w-full mt-4">
        {[
          { path: '/', label: 'Dashboard', icon: '✦', allowed: 'all' },
          { path: '/chat', label: 'AI Assistant', icon: '🤖', allowed: 'all' },
          { path: '/classroom', label: user?.role === 'professor' ? 'Manage Classes' : 'My Classes', icon: '🏫', allowed: 'all' },
          { path: '/analytics', label: 'Analytics', icon: '📊', allowed: 'professor' },
          { path: '/evaluation', label: 'Evaluation', icon: '📝', allowed: 'professor' },
          { path: '/testing', label: 'Testing', icon: '🧪', allowed: 'student' },
          { path: '/leaderboard', label: 'Leaderboard', icon: '🏆', allowed: 'student' },
          { path: '/doubts', label: user?.role === 'professor' ? 'Student Doubts' : 'Ask Doubt', icon: '❓', allowed: 'all' },
          { path: '/quiz', label: user?.role === 'professor' ? 'Create Quiz' : 'Take Quiz', icon: '✨', allowed: 'all' },
          { path: '/notifications', label: 'Notifications', icon: '🔔', allowed: 'all' },
        ].filter(item => item.allowed === 'all' || item.allowed === user?.role).map((item, i) => (
          <motion.div custom={i} initial="hidden" animate="visible" variants={navVariants} key={item.path}>
            <Link to={item.path} className={`flex items-center px-4 py-3 rounded-xl transition font-medium ${isActive(item.path)} hover:shadow-lg`}>
              <span className="mr-3 opacity-80">{item.icon}</span>
              {item.label}
            </Link>
          </motion.div>
        ))}
      </nav>

      <div className="p-6 mt-auto">
        <div className="bg-white/5 p-4 rounded-xl mb-4 text-sm font-medium border border-white/10 flex items-center">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold mr-3 shadow-lg">
                {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="truncate">
                <div className="text-white truncate">{user?.name || "User"}</div>
                <div className="text-xs text-gray-400 truncate">{user?.email || "user@email.com"}</div>
            </div>
        </div>
        <button onClick={() => { localStorage.clear(); window.location.href='/login' }} className="w-full py-3 px-4 glass-panel hover:bg-red-500 hover:text-white rounded-xl transition font-bold text-red-400 border border-red-500/20 shadow-none">
          Log Out
        </button>
      </div>
    </motion.div>
  );
}