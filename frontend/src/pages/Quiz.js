import { useState, useEffect } from "react";
import { generateQuiz, publishQuiz, fetchPublishedQuizzes, fetchQuizQuestions, submitQuizScore, fetchMyClasses, listClassPdfs, fetchQuizAttempts } from "../api";

export default function Quiz() {
  const user = JSON.parse(localStorage.getItem("user"));
  const isProfessor = user?.role?.toLowerCase() === "professor";

  // Shared State
  const [classes, setClasses] = useState([]);
  const [selectedClassCode, setSelectedClassCode] = useState("");
  const [classMaterials, setClassMaterials] = useState({});
  
  // Student specific Tabs
  const [activeTab, setActiveTab] = useState(isProfessor ? "create" : "assignments");

  // Generator State
  const [filename, setFilename] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [quizTitle, setQuizTitle] = useState("");
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // Student Assignment State
  const [publishedQuizzes, setPublishedQuizzes] = useState([]);
  const [takingQuizId, setTakingQuizId] = useState(null); // null means practice mode
  
  // Professor Submissions State
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [viewingAttemptsFor, setViewingAttemptsFor] = useState(null);
  
  // Quiz Taking State
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [studentAnswers, setStudentAnswers] = useState({}); // Stores {question_index: selected_option}

  useEffect(() => {
    async function loadClasses() {
      const data = await fetchMyClasses();
      const classList = Array.isArray(data) ? data : [];
      setClasses(classList);
      if (classList.length > 0) {
        const ccode = classList[0].class_code || classList[0].code;
        setSelectedClassCode(ccode);
        loadMaterials(classList);
      }
    }
    loadClasses();
  }, []);

  useEffect(() => {
    if (activeTab === "assignments" && selectedClassCode && !isProfessor) {
      loadPublishedQuizzes(selectedClassCode);
    }
  }, [selectedClassCode, activeTab, isProfessor]);

  async function loadMaterials(classList) {
    const materialsMap = {};
    await Promise.all(classList.map(async (cls) => {
      const c = cls.class_code || cls.code;
      const res = await listClassPdfs(c);
      materialsMap[c] = res.files || [];
    }));
    setClassMaterials(materialsMap);
  }

  async function loadPublishedQuizzes(code) {
    const data = await fetchPublishedQuizzes(code);
    setPublishedQuizzes(data.quizzes || []);
  }

  async function loadAttempts(quizId, quizTitle) {
    setViewingAttemptsFor({ id: quizId, title: quizTitle });
    const data = await fetchQuizAttempts(quizId);
    setQuizAttempts(data.attempts || []);
  }

  // Generate Practice (Student) or Draft Quiz (Professor)
  const handleGenerate = async () => {
    if (!filename || !selectedClassCode) {
        alert("Please select a classroom and material.");
        return;
    }
    setIsGenerating(true);
    const generated = await generateQuiz(filename, selectedClassCode, numQuestions);
    if (generated && generated.length > 0) {
      setGeneratedQuestions(generated);
      if (!isProfessor) {
         // Student Practice immediately starts
         setQuestions(generated);
         setCurrentIdx(0);
         setScore(0);
         setIsFinished(false);
         setStudentAnswers({});
         setTakingQuizId(null); // Explicitly marks as practice
      }
    } else {
      alert("Failed to generate quiz from material.");
    }
    setIsGenerating(false);
  };

  const handlePublish = async () => {
    if (!quizTitle.trim()) return alert("Please enter a title for the quiz!");
    setIsPublishing(true);
    const res = await publishQuiz(selectedClassCode, quizTitle, filename, generatedQuestions);
    if (res && res.quiz_id) {
       alert("Quiz published successfully to the students!");
       setGeneratedQuestions([]);
       setQuizTitle("");
    } else {
       alert("Failed to publish quiz.");
    }
    setIsPublishing(false);
  };

  const startPublishedQuiz = async (quiz) => {
    setTakingQuizId(quiz.id);
    setQuizTitle(quiz.title);
    const data = await fetchQuizQuestions(quiz.id);
    if (data.questions && data.questions.length > 0) {
       setQuestions(data.questions);
       setCurrentIdx(0);
       setScore(0);
       setIsFinished(false);
       setStudentAnswers({});
    } else {
       alert("Failed to load quiz questions.");
       setTakingQuizId(null);
    }
  };

  const handleSelect = (key) => {
    setStudentAnswers(prev => ({
      ...prev,
      [currentIdx]: key
    }));
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSubmitExecution = async () => {
    const isPractice = isProfessor || !takingQuizId;

    if (isPractice) {
       // Evaluate locally immediately for practice mode
       let finalScore = 0;
       questions.forEach((q, idx) => {
          if (studentAnswers[idx] === q.correct_option) {
             finalScore++;
          }
       });
       setScore(finalScore);
       setIsFinished(true);
    } else {
       // Submit to backend Leaderboard format Official Submission
       const payload = {};
       questions.forEach((q, idx) => {
          payload[q.id.toString()] = studentAnswers[idx];
       });
       
       const result = await submitQuizScore(takingQuizId, selectedClassCode, payload);
       if (result) {
          setScore(result.score);
          alert(`Score submitted! You earned ${result.points_awarded} Leaderboard points!`);
          setIsFinished(true);
       } else {
          alert("Failed to submit quiz score to the server.");
       }
    }
  };

  const currentFiles = classMaterials[selectedClassCode] || [];

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold gradient-text mb-6">
        {isProfessor ? "Create & Publish AI Quiz" : "Interactive Quizzes"}
      </h2>

      {isProfessor && (
        <div className="flex gap-4 mb-6 mt-2 border-b border-white/10 pb-4">
          <button
            onClick={() => { setActiveTab("create"); setGeneratedQuestions([]); setViewingAttemptsFor(null); }}
            className={`px-6 py-2 rounded-xl font-bold transition ${activeTab === "create" ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30" : "bg-white/5 text-gray-400 hover:text-white"}`}
          >
            Create Quiz
          </button>
          <button
            onClick={() => { setActiveTab("submissions"); setGeneratedQuestions([]); setViewingAttemptsFor(null); if(selectedClassCode) loadPublishedQuizzes(selectedClassCode); }}
            className={`px-6 py-2 rounded-xl font-bold transition ${activeTab === "submissions" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30" : "bg-white/5 text-gray-400 hover:text-white"}`}
          >
            Published Quizzes
          </button>
        </div>
      )}

      {!isProfessor && (
        <div className="flex gap-4 mb-6 mt-2 border-b border-white/10 pb-4">
          <button
            onClick={() => { setActiveTab("assignments"); setQuestions([]); }}
            className={`px-6 py-2 rounded-xl font-bold transition ${activeTab === "assignments" ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30" : "bg-white/5 text-gray-400 hover:text-white"}`}
          >
            Assignments (Published)
          </button>
          <button
            onClick={() => { setActiveTab("practice"); setQuestions([]); }}
            className={`px-6 py-2 rounded-xl font-bold transition ${activeTab === "practice" ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30" : "bg-white/5 text-gray-400 hover:text-white"}`}
          >
            Self-Practice (Generator)
          </button>
        </div>
      )}

      {/* GENERATOR UI */}
      {((isProfessor && activeTab === "create") || (!isProfessor && activeTab === "practice")) && questions.length === 0 && generatedQuestions.length === 0 && (
        <div className="glass-panel p-6 rounded-2xl w-full max-w-3xl mb-6 flex flex-col gap-4 border-l-4 border-l-blue-500">
          {classes.length > 0 ? (
            <>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Select Classroom Context</label>
                <select 
                  value={selectedClassCode} 
                  onChange={e => {
                      setSelectedClassCode(e.target.value);
                      setFilename("");
                  }}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-gray-200"
                >
                  <option value="" disabled className="bg-gray-800">Choose a class...</option>
                  {classes.map((cls, i) => (
                    <option key={i} value={cls.class_code || cls.code} className="bg-gray-800 text-white">
                      {cls.name} ({cls.class_code || cls.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Target Course Material</label>
                <select 
                  value={filename} 
                  onChange={e => setFilename(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-gray-200"
                >
                  <option value="" disabled className="bg-gray-800">Choose material to generate from...</option>
                  {currentFiles.map((file, i) => (
                    <option key={i} value={file} className="bg-gray-800 text-white">
                      {file}
                    </option>
                  ))}
                </select>
                {currentFiles.length === 0 && (
                  <p className="text-xs text-orange-400 mt-2">No materials found in this class.</p>
                )}
              </div>

              <div className="flex gap-4 items-end">
                <div className="w-1/3">
                   <label className="block text-sm text-gray-400 mb-2">Number of Questions</label>
                   <input
                     type="number"
                     min="1"
                     max="20"
                     value={numQuestions}
                     onChange={e => setNumQuestions(e.target.value)}
                     className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-white"
                   />
                </div>
                <button 
                  onClick={handleGenerate}
                  disabled={isGenerating || !filename}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 transition px-6 py-3 rounded-xl font-medium shadow-lg shadow-blue-500/30 text-white disabled:opacity-50 h-[50px]"
                >
                  {isGenerating ? "Generating Database..." : "Generate AI Quiz"}
                </button>
              </div>
            </>
          ) : (
            <p className="text-gray-400">Please join or create a classroom first to access generation.</p>
          )}
        </div>
      )}

      {/* PROFESSOR PUBLISH PREVIEW */}
      {isProfessor && generatedQuestions.length > 0 && (
         <div className="glass-panel p-8 rounded-2xl max-w-3xl mb-6 border-l-4 border-l-green-500">
           <h3 className="text-xl font-bold mb-4 text-green-400">Quiz Generated Successfully!</h3>
           <p className="text-sm text-gray-400 mb-6">Review the {generatedQuestions.length} questions and publish them to <b>{selectedClassCode}</b>.</p>
           
           <input
             placeholder="Enter Official Quiz Title (e.g. Chapter 4 Assessment)"
             value={quizTitle}
             onChange={e => setQuizTitle(e.target.value)}
             className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-green-500 transition text-white mb-6"
           />
           
           <div className="max-h-64 overflow-y-auto mb-6 pr-2 space-y-4">
              {generatedQuestions.map((q, i) => (
                 <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/5">
                    <p className="font-bold mb-2">{i+1}. {q.question}</p>
                    <p className="text-sm text-green-400">Answer: {q.correct_option}. {q.answer}</p>
                 </div>
              ))}
           </div>
           
           <div className="flex gap-4">
              <button 
                onClick={() => setGeneratedQuestions([])}
                className="bg-white/10 hover:bg-white/20 transition px-6 py-3 rounded-xl font-medium text-white"
              >
                Discard
              </button>
              <button 
                onClick={handlePublish}
                disabled={isPublishing}
                className="flex-1 bg-green-600 hover:bg-green-500 transition px-6 py-3 rounded-xl font-bold shadow-lg shadow-green-500/30 text-white disabled:opacity-50"
              >
                {isPublishing ? "Publishing..." : "Publish Quiz to Students"}
              </button>
           </div>
         </div>
      )}

      {/* PROFESSOR PUBLISHED QUIZZES TAB */}
      {isProfessor && activeTab === "submissions" && !viewingAttemptsFor && (
         <div className="glass-panel p-6 rounded-2xl w-full max-w-3xl mb-6 border-l-4 border-l-purple-500">
           <h3 className="text-xl font-semibold mb-4">Published Quizzes Overview</h3>
           <select 
             value={selectedClassCode} 
             onChange={e => {
                 setSelectedClassCode(e.target.value);
                 loadPublishedQuizzes(e.target.value);
             }}
             className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500 transition text-gray-200 mb-6"
           >
             <option value="" disabled className="bg-gray-800">Select Class...</option>
             {classes.map((cls, i) => (
               <option key={i} value={cls.class_code || cls.code} className="bg-gray-800 text-white">
                 {cls.name} ({cls.class_code || cls.code})
               </option>
             ))}
           </select>

           {publishedQuizzes.length === 0 ? (
             <p className="text-gray-400">You haven't published any quizzes here yet.</p>
           ) : (
             <div className="space-y-4">
               {publishedQuizzes.map(quiz => (
                 <div key={quiz.id} className="bg-white/5 p-4 rounded-xl border border-white/10 flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-lg text-white">{quiz.title}</h4>
                      <p className="text-xs text-gray-400 mt-1">Ref: {quiz.filename}</p>
                    </div>
                    <button 
                      onClick={() => loadAttempts(quiz.id, quiz.title)}
                      className="bg-purple-600 hover:bg-purple-500 transition px-6 py-2 rounded-xl font-medium shadow-lg shadow-purple-500/30 text-sm"
                    >
                      View Submissions
                    </button>
                 </div>
               ))}
             </div>
           )}
         </div>
      )}

      {/* PROFESSOR VIEW SUBMISSIONS UI */}
      {isProfessor && activeTab === "submissions" && viewingAttemptsFor && (
         <div className="glass-panel p-6 rounded-2xl w-full max-w-3xl mb-6 border-l-4 border-l-indigo-500">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-xl font-semibold">Submissions: {viewingAttemptsFor.title}</h3>
                    <p className="text-sm text-gray-400">Class: {selectedClassCode}</p>
                </div>
                <button 
                  onClick={() => setViewingAttemptsFor(null)} 
                  className="bg-white/10 hover:bg-white/20 transition px-4 py-2 rounded-xl text-sm font-medium"
                >
                  &larr; Back
                </button>
            </div>
            
            <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
               <table className="w-full text-left">
                  <thead className="bg-white/5 border-b border-white/10 uppercase text-xs tracking-wider text-gray-400">
                     <tr>
                        <th className="p-4">Student</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Score Earned</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                     {quizAttempts.length === 0 ? (
                        <tr><td colSpan="3" className="p-6 text-center text-gray-400">No students enrolled or no attempts yet.</td></tr>
                     ) : (
                        quizAttempts.map((attempt, i) => (
                           <tr key={i} className="hover:bg-white/10 transition">
                              <td className="p-4">{attempt.student_name}</td>
                              <td className="p-4">
                                 {attempt.status === "Submitted" ? (
                                     <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-bold">Submitted</span>
                                 ) : (
                                     <span className="bg-gray-500/20 text-gray-400 px-2 py-1 rounded text-xs font-bold">Not Attempted</span>
                                 )}
                              </td>
                              <td className="p-4 text-right font-mono font-bold">
                                 {attempt.score !== null ? `${attempt.score * 10} pts` : '--'}
                              </td>
                           </tr>
                        ))
                     )}
                  </tbody>
               </table>
            </div>
         </div>
      )}

      {/* STUDENT PUBLISHED QUIZZES TAB */}
      {!isProfessor && activeTab === "assignments" && questions.length === 0 && (
         <div className="glass-panel p-6 rounded-2xl w-full max-w-3xl mb-6 border-l-4 border-l-purple-500">
           <h3 className="text-xl font-semibold mb-4">Classroom Assignments</h3>
           <select 
             value={selectedClassCode} 
             onChange={e => setSelectedClassCode(e.target.value)}
             className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500 transition text-gray-200 mb-6"
           >
             <option value="" disabled className="bg-gray-800">Select Class...</option>
             {classes.map((cls, i) => (
               <option key={i} value={cls.class_code || cls.code} className="bg-gray-800 text-white">
                 {cls.name} ({cls.class_code || cls.code})
               </option>
             ))}
           </select>

           {publishedQuizzes.length === 0 ? (
             <p className="text-gray-400">No active quizzes published by your professor for this class.</p>
           ) : (
             <div className="space-y-4">
               {publishedQuizzes.map(quiz => (
                 <div key={quiz.id} className="bg-white/5 p-4 rounded-xl border border-white/10 flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-lg text-white">{quiz.title}</h4>
                      <p className="text-xs text-gray-400 mt-1">Ref: {quiz.filename}</p>
                    </div>
                    <button 
                      onClick={() => startPublishedQuiz(quiz)}
                      className="bg-purple-600 hover:bg-purple-500 transition px-6 py-2 rounded-xl font-medium shadow-lg shadow-purple-500/30"
                    >
                      Take Quiz
                    </button>
                 </div>
               ))}
             </div>
           )}
         </div>
      )}


      {/* QUESTION UI (For Taking Quizzes) */}
      {questions.length > 0 && !isFinished && (
        <div className="glass-panel p-8 rounded-2xl max-w-3xl relative flex flex-col min-h-[400px]">
           <div className="text-xs font-bold text-gray-400 absolute top-4 right-6 uppercase tracking-widest">
              Question {currentIdx + 1} of {questions.length}
           </div>
           
           <h3 className="text-xl font-medium mt-4 mb-8 leading-relaxed">
             {questions[currentIdx].question}
           </h3>

           <div className="space-y-4 flex-1">
             {Object.entries(questions[currentIdx].options).map(([key, value]) => {
                const isSelected = key === studentAnswers[currentIdx];
                let highlightClass = "bg-white/5 border-white/10 hover:bg-white/10";
                
                if (isSelected) {
                   highlightClass = "bg-blue-500/30 border-blue-500 text-blue-200 shadow-sm shadow-blue-500/20";
                }

                return (
                  <button
                    key={key}
                    onClick={() => handleSelect(key)}
                    className={`w-full text-left p-4 rounded-xl border transition ${highlightClass}`}
                  >
                    <span className="font-bold mr-4">{key}.</span> {value}
                  </button>
                );
             })}
           </div>

           {/* Quiz Navigation Controls */}
           <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-center">
              <button 
                 onClick={handlePrevious}
                 disabled={currentIdx === 0}
                 className="px-6 py-2 rounded-lg font-bold bg-white/5 hover:bg-white/10 disabled:opacity-30 transition text-gray-300"
              >
                 &larr; Previous
              </button>
              
              {currentIdx + 1 < questions.length ? (
                 <button 
                    onClick={handleNext}
                    className="px-6 py-2 rounded-lg font-bold bg-blue-600 hover:bg-blue-500 transition shadow-lg shadow-blue-500/30 text-white"
                 >
                    Next &rarr;
                 </button>
              ) : (
                 <button 
                    onClick={handleSubmitExecution}
                    disabled={Object.keys(studentAnswers).length < questions.length}
                    className="px-6 py-2 rounded-lg font-bold bg-green-600 hover:bg-green-500 transition shadow-lg shadow-green-500/30 text-white disabled:opacity-30 disabled:cursor-not-allowed"
                 >
                    Submit Quiz
                 </button>
              )}
           </div>
        </div>
      )}

      {/* FINISHED UI */}
      {isFinished && (
        <div className="glass-panel p-8 rounded-2xl max-w-3xl flex flex-col items-center justify-center">
          <h3 className="text-2xl font-bold mb-2">Quiz Completed!</h3>
          <p className="text-gray-400 mb-6">You scored {score} out of {questions.length}</p>
          <div className="text-6xl font-black gradient-text">{Math.round((score/questions.length)*100)}%</div>
          
          <button 
             onClick={() => {
                 setQuestions([]);
                 if (!isProfessor) setActiveTab("assignments");
             }}
             className="mt-8 bg-white/10 hover:bg-white/20 px-6 py-2 rounded-xl transition"
          >
             Return to Dashboard
          </button>
        </div>
      )}
    </div>
  );
}