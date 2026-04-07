import { useState, useEffect } from "react";
import FileUpload from "../components/FileUpload";
import { uploadTest, fetchTestingProgress } from "../api";

export default function Testing() {
  const [feedback, setFeedback] = useState([]);

  useEffect(() => {
    loadProgress();
  }, []);

  async function loadProgress() {
    const data = await fetchTestingProgress();
    if (Array.isArray(data)) {
      // Show newest first
      setFeedback(data.reverse());
    }
  }

  const handleUploadTest = async (formData) => {
    const res = await uploadTest(formData);
    if (res && res.score !== undefined) {
      // The API returns the score and a message. We also want to display the filename, 
      // but if the uploadTest doesn't return the full model object, we can just reload history.
      await loadProgress(); 
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold gradient-text mb-6">Testing & Progress Tracking</h2>
      <div className="grid grid-cols-2 gap-8">
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-xl font-semibold mb-4">Upload Assignment (.zip / .pdf)</h3>
          <p className="text-sm text-gray-400 mb-6">Upload your project for self-evaluation. The AI will provide instant feedback and add the result to your Leaderboard score.</p>
          <FileUpload onUpload={handleUploadTest} />
        </div>
        <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-blue-500">
          <h3 className="text-xl font-semibold mb-4">Recent Feedback</h3>
          <div className="space-y-4">
            {feedback.map((f, i) => (
              <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/10">
                <span className="text-xs text-blue-400 font-bold uppercase tracking-wider">{f.filename || "Test Submission"}</span>
                <p className="mt-2 text-xl text-white font-black text-green-400">Score: {f.score}/100</p>
                <p className="mt-1 text-sm text-gray-300">Added to your overall Leaderboard average.</p>
              </div>
            ))}
            {feedback.length === 0 && <p className="text-sm text-gray-400">No feedback yet. Upload a file to get started.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
