import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { sendMessage } from "../api";
import { motion, AnimatePresence } from "framer-motion";

export default function Chat() {
  const [messages, setMessages] = useState([
    { role: "agent", text: "Hello! I am your Intelligent Assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));
  const chatEndRef = useRef(null);

  const isProfessor = user?.role === "professor";

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userText = input;
    const newMsg = { role: "user", text: userText };
    setMessages((prev) => [...prev, newMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const reply = await sendMessage(userText);
      setMessages((prev) => [...prev, { role: "agent", text: reply }]);
    } catch(err) {
      setMessages((prev) => [...prev, { role: "agent", text: "⚠️ Error connecting to assistant." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const messageVariants = {
    hidden: { opacity: 0, y: 10, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", bounce: 0.4 } }
  };

  return (
    <div className="p-8 h-full flex flex-col max-w-6xl mx-auto w-full">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between border-b border-white/10 pb-4">
        <div>
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-extrabold gradient-text tracking-tight"
          >
            {isProfessor ? "Professor-Centric Agent" : "Student-Centric Agent"}
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 mt-2 font-medium"
          >
            {isProfessor 
              ? "Your personal AI co-pilot for pedagogy and evaluation." 
              : "Your learning companion to explain concepts and track progress."}
          </motion.p>
        </div>
        <button onClick={() => setMessages([{ role: "agent", text: "History cleared. How can I assist you now?" }])} className="mt-4 sm:mt-0 px-4 py-2 text-sm text-red-400 hover:text-white border border-red-500/30 hover:bg-red-500/80 rounded-lg transition-all font-bold">
            Clear History
        </button>
      </div>

      <div className="glass-panel flex-1 rounded-3xl flex flex-col overflow-hidden relative shadow-2xl border border-white/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600 rounded-full filter blur-[120px] opacity-10 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600 rounded-full filter blur-[120px] opacity-10 pointer-events-none"></div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto w-full p-8 space-y-6 scroll-smooth z-10">
          <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div 
               key={i} 
               variants={messageVariants}
               initial="hidden"
               animate="visible"
               layout
               className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div 
                className={`max-w-[85%] sm:max-w-[75%] p-5 rounded-3xl shadow-xl backdrop-blur-md border border-white/5 ${
                  msg.role === "user" 
                    ? "bg-blue-600/90 rounded-br-none text-white border-blue-400/30" 
                    : "bg-white/5 rounded-bl-none text-gray-200"
                }`}
              >
                <div className={`text-xs font-black mb-2 tracking-widest ${msg.role === "user" ? "text-blue-200 opacity-80" : "text-purple-400"}`}>
                  {msg.role === "user" ? "YOU" : "ASSISTANT"}
                </div>
                {msg.role === "user" ? (
                  <p className="leading-relaxed font-medium text-[15px]">{msg.text}</p>
                ) : (
                  <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10 max-w-none text-[15px]">
                     <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <motion.div 
               initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
               className="flex justify-start"
            >
               <div className="bg-white/5 border border-white/10 rounded-bl-none p-5 rounded-3xl backdrop-blur-md">
                 <div className="flex space-x-2 items-center h-4">
                     <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                     <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                     <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                 </div>
               </div>
            </motion.div>
          )}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 sm:p-6 bg-[#0a0d13]/80 border-t border-white/10 backdrop-blur-xl z-20">
          <div className="flex gap-4">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask a question or request a summary..."
              className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-purple-500 transition shadow-inner font-medium text-white placeholder-gray-500"
              disabled={isLoading}
            />
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSend}
              disabled={isLoading}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 disabled:grayscale transition px-8 py-4 rounded-2xl font-bold shadow-lg shadow-purple-500/30 text-white flex items-center justify-center min-w-[120px]"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
              Send
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}