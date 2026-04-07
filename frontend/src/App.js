import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import Classroom from "./pages/Classroom";
import Quiz from "./pages/Quiz";
import Notifications from "./pages/Notifications";
import Login from "./pages/Login";
import Analytics from "./pages/Analytics";
import Evaluation from "./pages/Evaluation";
import Doubts from "./pages/Doubts";
import Leaderboard from "./pages/Leaderboard";
import Testing from "./pages/Testing";
import Survey from "./pages/Survey";

function App() {
  return (
    <Router>
      <Routes>

        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/survey" element={<Survey />} />

        {/* Protected */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="flex h-screen bg-[#0d1117] text-white overflow-hidden relative">
                {/* Global Ambient Glow for Glassmorphism */}
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-purple-600 rounded-full filter blur-[150px] opacity-20 pointer-events-none"></div>
                <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-blue-600 rounded-full filter blur-[150px] opacity-20 pointer-events-none"></div>

                <Sidebar />

                <div className="flex-1 flex flex-col z-10 relative">
                  <div className="flex-1 p-6 overflow-y-auto">
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/chat" element={<Chat />} />
                      <Route path="/classroom" element={<Classroom />} />
                      <Route path="/quiz" element={<Quiz />} />
                      <Route path="/notifications" element={<Notifications />} />
                      <Route path="/analytics" element={<Analytics />} />
                      <Route path="/evaluation" element={<Evaluation />} />
                      <Route path="/doubts" element={<Doubts />} />
                      <Route path="/leaderboard" element={<Leaderboard />} />
                      <Route path="/testing" element={<Testing />} />
                    </Routes>
                  </div>
                </div>

              </div>
            </ProtectedRoute>
          }
        />

      </Routes>
    </Router>
  );
}

export default App;