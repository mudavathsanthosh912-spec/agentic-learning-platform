import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser, checkSurvey } from "../api";
import { motion, AnimatePresence } from "framer-motion";

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  
  // Registration specific state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [role, setRole] = useState("student");

  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      console.log("Attempting Login...");
      const res = await loginUser(identifier, password);
      
      if (res.access_token && res.user) {
        localStorage.setItem("token", res.access_token);
        localStorage.setItem("user", JSON.stringify(res.user));
        
        if (res.user.role.toLowerCase() === "professor") {
          const surveyCheck = await checkSurvey();
          if (!surveyCheck.completed) {
            navigate("/survey");
          } else {
            navigate("/");
          }
        } else {
          navigate("/");
        }
      } else {
        alert(res.detail ? JSON.stringify(res.detail) : "Login failed - Invalid credentials");
      }
    } catch (err) {
      console.error(err);
      alert("Error logging in. Make sure backend is running.");
    }
  };

  const handleRegister = async () => {
    try {
        console.log("Attempting Register...");
        const generatedId = studentId || `PROF-${Math.floor(1000 + Math.random() * 9000)}`;
        const res = await registerUser({ name, email, password, role, student_id: generatedId });

        if (res.user) {
            // Auto login after successful register
            const loginRes = await loginUser(email, password);
            if (loginRes?.access_token) {
                localStorage.setItem("token", loginRes.access_token);
                localStorage.setItem("user", JSON.stringify(loginRes.user));
                if (loginRes.user.role.toLowerCase() === "professor") {
                    navigate("/survey");
                } else {
                    navigate("/");
                }
            } else {
                alert(typeof loginRes.detail === 'object' ? JSON.stringify(loginRes.detail) : (loginRes.detail || "Auto-login failed"));
            }
        } else {
            alert(typeof res.detail === 'object' ? JSON.stringify(res.detail) : (res.detail || "Registration failed"));
        }

    } catch (err) {
        console.error(err);
        alert("Error registering. Make sure backend is running.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d1117] text-white p-4 relative z-0">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 rounded-full filter blur-[120px] opacity-20 pointer-events-none -z-10"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600 rounded-full filter blur-[120px] opacity-20 pointer-events-none -z-10"></div>

      <div className="glass-panel p-8 rounded-3xl space-y-6 w-full max-w-md relative z-20 shadow-2xl border border-white/10 pointer-events-auto">
        <div className="text-center relative z-20 mb-8 mt-2">
          <h2 className="text-4xl font-extrabold gradient-text mb-2 tracking-tight">AgenticLearn</h2>
          <p className="text-gray-400 text-sm font-medium">
             {isRegistering ? "Create your intelligent account" : "Sign in to your intelligent classroom"}
          </p>
        </div>

        <AnimatePresence mode="wait">
        {!isRegistering ? (
            <motion.div 
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="space-y-5 relative z-30"
            >
            <input
                placeholder="Email or Student ID"
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3.5 outline-none focus:border-blue-500 transition font-medium text-white placeholder-gray-500 shadow-inner block"
            />
            <input
                type="password"
                placeholder="Password"
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3.5 outline-none focus:border-blue-500 transition font-medium text-white placeholder-gray-500 shadow-inner block"
            />
            <button
                type="button"
                onClick={handleLogin}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition px-4 py-3.5 w-full rounded-xl font-bold shadow-lg shadow-purple-500/20 text-white mt-6 cursor-pointer block"
            >
                Enter Platform
            </button>
            <p className="text-center text-sm text-gray-400 mt-6 cursor-pointer hover:text-white transition font-medium" onClick={() => setIsRegistering(true)}>
                Don't have an account? <span className="text-blue-400 font-bold hover:underline">Sign up</span>
            </p>
            </motion.div>
        ) : (
            <motion.div 
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-5 relative z-30"
            >
                <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 shadow-inner">
                    <button 
                        type="button"
                        onClick={() => setRole("student")}
                        className={`flex-1 py-2.5 text-sm font-bold rounded-lg cursor-pointer transition-all block ${role === 'student' ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
                    >
                        Student
                    </button>
                    <button 
                        type="button"
                        onClick={() => setRole("professor")}
                        className={`flex-1 py-2.5 text-sm font-bold rounded-lg cursor-pointer transition-all block ${role === 'professor' ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
                    >
                        Professor
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <input
                      placeholder="Full Name"
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 outline-none focus:border-purple-500 transition font-medium text-white placeholder-gray-500 shadow-inner block"
                  />
                  {role === "student" && (
                      <input
                          placeholder="Student ID"
                          onChange={(e) => setStudentId(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 outline-none focus:border-purple-500 transition font-medium text-white placeholder-gray-500 shadow-inner block"
                      />
                  )}
                </div>
                
                <input
                    placeholder="Email Address"
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 outline-none focus:border-purple-500 transition font-medium text-white placeholder-gray-500 shadow-inner block"
                />
                
                <input
                    type="password"
                    placeholder="Password"
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 outline-none focus:border-purple-500 transition font-medium text-white placeholder-gray-500 shadow-inner block"
                />
                
                <button
                    type="button"
                    onClick={handleRegister}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 cursor-pointer block transition px-4 py-3.5 w-full rounded-xl font-bold shadow-lg shadow-purple-500/20 text-white mt-6"
                >
                    Create Account
                </button>
                <p className="text-center text-sm text-gray-400 mt-6 cursor-pointer hover:text-white transition font-medium" onClick={() => setIsRegistering(false)}>
                    Already have an account? <span className="text-purple-400 font-bold hover:underline">Sign in</span>
                </p>
            </motion.div>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
}