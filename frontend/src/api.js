const BASE_URL = "http://localhost:8000";

// Send message
export const sendMessage = async (message) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const response = await fetch(`${BASE_URL}/chat?token=${token}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) throw new Error("Backend error");
    const data = await response.json();
    return data.response;

  } catch (error) {
    console.error(error);
    return "⚠️ Backend not responding";
  }
};

export const professorAssist = async (classCode, question) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const response = await fetch(`${BASE_URL}/professor_agent/assist?class_code=${classCode}&question=${encodeURIComponent(question)}&token=${token}`, {
      method: "POST"
    });
    const data = await response.json();
    return data.response;
  } catch (error) {
    console.error(error);
    return "⚠️ Backend error";
  }
};

export const askDocument = async (filename, question) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const response = await fetch(`${BASE_URL}/chat/ask?filename=${encodeURIComponent(filename)}&question=${encodeURIComponent(question)}&token=${token}`, {
      method: "POST"
    });
    const data = await response.json();
    return data.answer || "⚠️ No answer found.";
  } catch (error) {
    console.error(error);
    return "⚠️ Backend error";
  }
};

export const generateQuiz = async (filename, classCode, numQuestions = 5) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const response = await fetch(`${BASE_URL}/quiz/generate-quiz?filename=${encodeURIComponent(filename)}&class_code=${encodeURIComponent(classCode)}&num_questions=${numQuestions}&token=${token}`, {
      method: "POST"
    });
    const data = await response.json();
    return data.quiz || [];
  } catch (error) {
    console.error(error);
    return [];
  }
};

// Get chat history
export const getHistory = async () => {
  const token = localStorage.getItem("token") || "test";
  try {
    const response = await fetch(`${BASE_URL}/chat/history?token=${token}`);

    return await response.json();
  } catch (error) {
    console.error(error);
    return [];
  }
};

// Delete history
export const deleteHistory = async () => {
  const token = localStorage.getItem("token") || "test";
  try {
    await fetch(`${BASE_URL}/chat/delete-history?token=${token}`, {
      method: "DELETE",
    });
  } catch (error) {
    console.error(error);
  }
};

export const loginUser = async (identifier, password) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ identifier, password }),
  });

  return await res.json();
};

export const registerUser = async (data) => {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return await res.json();
};

export const checkSurvey = async () => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/survey/?token=${token}`);
    return await res.json();
  } catch (err) {
    return { completed: false };
  }
};

export const submitSurvey = async (style) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/survey/?style=${encodeURIComponent(style)}&token=${token}`, {
      method: "POST"
    });
    return await res.json();
  } catch (err) {
    return { error: "Failed to submit survey" };
  }
};

// ---------------- CLASSROOM & ENROLLMENT ----------------

export const fetchMyClasses = async () => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/enrollment/my-classes?token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
};

export const createClass = async (name, subject) => {
  const token = localStorage.getItem("token") || "test";
  const res = await fetch(`${BASE_URL}/classroom/create-class?name=${encodeURIComponent(name)}&subject=${encodeURIComponent(subject)}&token=${token}`, {
    method: "POST"
  });
  return await res.json();
};

export const joinClass = async (classCode) => {
  const token = localStorage.getItem("token") || "test";
  const res = await fetch(`${BASE_URL}/enrollment/join-class?class_code=${classCode}&token=${token}`, {
    method: "POST"
  });
  return await res.json();
};

export const getStudentsInfo = async (classCode) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/classroom/students?class_code=${encodeURIComponent(classCode)}&token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
};

export const viewSubmissions = async (classCode) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/submission/view-submissions?class_code=${encodeURIComponent(classCode)}&token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
};

export const evaluateSubmission = async (submissionId) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/submission/evaluate?submission_id=${submissionId}&token=${token}`, {
      method: "POST"
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};

// ---------------- SCORES & TESTING ----------------

export const fetchLeaderboard = async (classCode) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/score/leaderboard/${encodeURIComponent(classCode)}?token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
};

export const fetchClassAnalytics = async (classCode) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/analytics/class/${encodeURIComponent(classCode)}?token=${token}`);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const fetchStudentAnalytics = async (studentId) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/analytics/student/${studentId}?token=${token}`);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const listClassPdfs = async (classCode) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/pdf/list/${encodeURIComponent(classCode)}?token=${token}`);
    if (!res.ok) return { files: [] };
    return await res.json();
  } catch (err) {
    console.error(err);
    return { files: [] };
  }
};

export const getPdfDownloadUrl = (classCode, filename) => {
  const token = localStorage.getItem("token") || "test";
  return `${BASE_URL}/pdf/download/${encodeURIComponent(classCode)}/${encodeURIComponent(filename)}?token=${token}`;
};

// ---------------- DOUBTS ----------------
export const askDoubt = async (classCode, question) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/doubt/ask-doubt?class_code=${encodeURIComponent(classCode)}&question=${encodeURIComponent(question)}&token=${token}`, {
      method: "POST"
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const viewMyDoubts = async (classCode) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/doubt/my-doubts?class_code=${encodeURIComponent(classCode)}&token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
};

export const viewProfessorDoubts = async (classCode) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/doubt/view-doubts?class_code=${encodeURIComponent(classCode)}&token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
};

export const answerDoubt = async (doubtId, answer) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/doubt/answer-doubt?doubt_id=${doubtId}&answer=${encodeURIComponent(answer)}&token=${token}`, {
      method: "POST"
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const uploadTest = async (formData) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/testing/upload-test?token=${token}`, {
      method: "POST",
      body: formData // No Content-Type header when sending FormData; browser sets it with boundary
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const fetchTestingProgress = async () => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/testing/progress?token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
};

export const uploadProfessorPdf = async (formData, classCode) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/pdf/upload-pdf?token=${token}&class_code=${encodeURIComponent(classCode)}`, {
      method: "POST",
      body: formData
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const uploadStudentSubmission = async (formData, classCode) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/submission/submit?token=${token}&class_code=${encodeURIComponent(classCode)}`, {
      method: "POST",
      body: formData
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};

// ---------------- QUIZ PERSISTENCE ----------------
export const publishQuiz = async (classCode, title, filename, questions) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/quiz/publish?class_code=${encodeURIComponent(classCode)}&title=${encodeURIComponent(title)}&filename=${encodeURIComponent(filename)}&token=${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(questions)
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const fetchPublishedQuizzes = async (classCode) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/quiz/list/${encodeURIComponent(classCode)}?token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return { quizzes: [] };
  }
};

export const fetchQuizQuestions = async (quizId) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/quiz/${quizId}?token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return { questions: [] };
  }
};

export const submitQuizScore = async (quizId, classCode, answers) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/quiz/${quizId}/submit?class_code=${encodeURIComponent(classCode)}&token=${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(answers)
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const fetchQuizAttempts = async (quizId) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/quiz/attempts/${quizId}?token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return { attempts: [] };
  }
};

// ---------------- NOTIFICATIONS ----------------
export const fetchMyNotifications = async () => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/notification/my-notifications?token=${token}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    return { notifications: [] };
  }
};

export const broadcastNotification = async (classCode, message) => {
  const token = localStorage.getItem("token") || "test";
  try {
    const res = await fetch(`${BASE_URL}/notification/broadcast?class_code=${encodeURIComponent(classCode)}&message=${encodeURIComponent(message)}&token=${token}`, {
      method: "POST"
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
};