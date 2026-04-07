import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);
  }, []);

  if (!user) return (
    <div className="flex h-full items-center justify-center">
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} 
        transition={{ repeat: Infinity, duration: 1.5 }}
        className="w-16 h-16 rounded-full bg-blue-500/50 blur-xl"
      />
    </div>
  );

  return (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="p-8 max-w-7xl mx-auto"
    >
      <div className="relative mb-12">
        <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500 rounded-full filter blur-[100px] opacity-10 pointer-events-none"></div>
        <h1 className="text-4xl font-extrabold mb-3 tracking-tight">
          Welcome back, <span className="gradient-text">{user.name}</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl">Here is an overview of your intelligent learning environment today. Navigate below to access your agentic tools.</p>
      </div>

      {user.role === "professor" ? <ProfessorDashboard /> : <StudentDashboard />}
    </motion.div>
  );
}

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0.4 } }
};

function ProfessorDashboard() {
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      <DashboardCard title="Manage Classrooms" icon="📚" link="/classroom" desc="Create and manage your virtual classrooms, upload notes and materials." color="blue"/>
      <DashboardCard title="View Analytics" icon="📊" link="/analytics" desc="Get in-depth insights into individual and class-wide student progress." color="purple" />
      <DashboardCard title="Leaderboard" icon="🏆" link="/leaderboard" desc="Compare performance against peers via the class leaderboard." color="yellow" />
      <DashboardCard title="Evaluate Submissions" icon="📝" link="/evaluation" desc="Leverage agent-powered evaluation to streamline assignment grading." color="green" />
      <DashboardCard title="Student Doubts" icon="❓" link="/doubts" desc="Review and reply to individual questions submitted by students." color="orange" />
      <DashboardCard title="AI Assistant" icon="🧠" link="/chat" desc="Interact with your Professor-Centric Agent for teaching strategies." color="pink" />
    </motion.div>
  );
}

function StudentDashboard() {
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      <DashboardCard title="My Classrooms" icon="🎓" link="/classroom" desc="Join classes using codes and view your enrolled peers." color="blue" />
      <DashboardCard title="Submit & Test" icon="📤" link="/testing" desc="Upload zip projects or assignments for ongoing agent evaluation." color="purple" />
      <DashboardCard title="Leaderboard" icon="🏆" link="/leaderboard" desc="Compare your performance against peers via the class leaderboard." color="green" />
      <DashboardCard title="Intelligent Assistant" icon="🧠" link="/chat" desc="Get personalized advice and generate quizzes based on course context." color="pink" />
      <DashboardCard title="Ask a Doubt" icon="❓" link="/doubts" desc="Submit private questions directly to your professor." color="orange" />
    </motion.div>
  );
}

function DashboardCard({ title, icon, link, desc, color }) {
  const colorMap = {
    blue: "hover:border-blue-500/50 hover:shadow-blue-500/20 bg-blue-500/5",
    purple: "hover:border-purple-500/50 hover:shadow-purple-500/20 bg-purple-500/5",
    green: "hover:border-green-500/50 hover:shadow-green-500/20 bg-green-500/5",
    orange: "hover:border-orange-500/50 hover:shadow-orange-500/20 bg-orange-500/5",
    pink: "hover:border-pink-500/50 hover:shadow-pink-500/20 bg-pink-500/5",
    yellow: "hover:border-yellow-500/50 hover:shadow-yellow-500/20 bg-yellow-500/5",
  };

  return (
    <motion.div variants={itemVariants} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="h-full">
        <Link to={link} className={`bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl p-8 rounded-3xl block h-full transition duration-300 relative overflow-hidden group ${colorMap[color]}`}>
            <div className="absolute -right-10 -top-10 w-48 h-48 bg-white opacity-0 group-hover:opacity-5 rounded-full transition duration-500 blur-3xl pointer-events-none"></div>
            <div className={`absolute bottom-0 right-0 w-32 h-32 opacity-20 filter blur-[80px] pointer-events-none ${colorMap[color].split(' ')[2]}`}></div>
            
            <div className="text-5xl mb-6 relative z-10 drop-shadow-lg filter">{icon}</div>
            <h3 className="text-2xl font-bold mb-3 relative z-10 text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-400 transition-all">{title}</h3>
            <p className="text-sm text-gray-400 font-medium leading-relaxed relative z-10">{desc}</p>
        </Link>
    </motion.div>
  );
}