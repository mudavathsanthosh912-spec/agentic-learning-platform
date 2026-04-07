import { useState, useEffect } from "react";
import FileUpload from "../components/FileUpload";
import { fetchMyClasses, createClass, joinClass, uploadProfessorPdf, uploadStudentSubmission, getStudentsInfo, listClassPdfs, getPdfDownloadUrl } from "../api";

export default function Classroom() {
  const [user, setUser] = useState(null);
  const [code, setCode] = useState("");
  const [subject, setSubject] = useState(""); // Only for professor
  const [classes, setClasses] = useState([]);
  const [uploadClassCode, setUploadClassCode] = useState("");
  const [roster, setRoster] = useState([]);
  const [showRosterModal, setShowRosterModal] = useState(false);
  const [currentRosterClass, setCurrentRosterClass] = useState("");
  const [classMaterials, setClassMaterials] = useState({});

  useEffect(() => {
    const rawUser = localStorage.getItem("user");
    if (rawUser) {
      setUser(JSON.parse(rawUser));
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadClasses();
    }
  }, [user]);

  async function loadClasses() {
    const data = await fetchMyClasses();
    const classList = Array.isArray(data) ? data : [];
    setClasses(classList);
    if (classList.length > 0 && !uploadClassCode) {
      setUploadClassCode(classList[0].class_code || classList[0].code);
    }

    // Load materials for all classes
    const materialsMap = {};
    await Promise.all(classList.map(async (cls) => {
      const c = cls.class_code || cls.code;
      const res = await listClassPdfs(c);
      materialsMap[c] = res.files || [];
    }));
    setClassMaterials(materialsMap);
  }

  const handleProfUpload = async (formData) => {
    if (!uploadClassCode) {
      alert("Please select a class to upload material to");
      return;
    }
    await uploadProfessorPdf(formData, uploadClassCode);
  };

  const handleStudentUpload = async (formData) => {
    if (!uploadClassCode) {
      alert("Please select a class to submit to");
      return;
    }
    await uploadStudentSubmission(formData, uploadClassCode);
  };

  const handleAction = async () => {
    if (user?.role?.toLowerCase() === "professor") {
      if (!code.trim() || !subject.trim()) return alert("Enter class name and subject!");
      await createClass(code, subject);
    } else {
      if (!code.trim()) return alert("Enter class code!");
      await joinClass(code);
    }
    
    setCode("");
    setSubject("");
    loadClasses();
  };

  const handleViewRoster = async (cls) => {
    setCurrentRosterClass(cls.name);
    const code = cls.class_code || cls.code;
    const studentsData = await getStudentsInfo(code);
    setRoster(Array.isArray(studentsData) ? studentsData : []);
    setShowRosterModal(true);
  };

  if (!user) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold gradient-text mb-6">
        {user?.role?.toLowerCase() === "professor" ? "Manage Classrooms" : "My Classrooms"}
      </h2>

      {/* Action Bar */}
      <div className="flex gap-4 mb-8">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={user?.role?.toLowerCase() === "professor" ? "Enter new class name..." : "Enter class code to join..."}
          className="flex-1 max-w-md bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
        />
        {user?.role?.toLowerCase() === "professor" && (
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Enter subject..."
            className="flex-1 max-w-md bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition"
          />
        )}
        <button
          onClick={handleAction}
          className="bg-blue-600 hover:bg-blue-500 transition px-6 py-3 rounded-xl font-medium shadow-lg shadow-blue-500/30 whitespace-nowrap"
        >
          {user?.role?.toLowerCase() === "professor" ? "Create Class" : "Join Class"}
        </button>
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {classes.length === 0 && <p className="text-gray-400">No classes found.</p>}
        {classes.map((cls, index) => (
          <div key={index} className="glass-panel p-6 rounded-2xl hover:border-blue-500/50 transition">
            <h3 className="text-xl font-bold mb-1">{cls.name}</h3>
            <p className="text-gray-400 text-sm mb-4">Code: <span className="text-white font-mono">{cls.class_code || cls.code}</span></p>
            
            {user?.role?.toLowerCase() === "student" && classMaterials[cls.class_code || cls.code]?.length > 0 && (
              <div className="mb-4 bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-xs text-blue-400 font-bold mb-2 tracking-wider">COURSE MATERIALS</p>
                <div className="space-y-2">
                  {classMaterials[cls.class_code || cls.code].map((filename, i) => (
                    <a 
                      key={i} 
                      href={getPdfDownloadUrl(cls.class_code || cls.code, filename)} 
                      target="_blank" rel="noreferrer"
                      className="block text-sm text-gray-300 hover:text-white hover:underline truncate"
                    >
                      📄 {filename}
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button className="bg-white/10 hover:bg-white/20 transition px-4 py-2 rounded-lg font-medium text-sm flex-1">
                Open
              </button>
              <button 
                onClick={() => handleViewRoster(cls)}
                className="bg-purple-600/20 text-purple-400 hover:bg-purple-600/40 transition px-4 py-2 rounded-lg font-medium text-sm"
              >
                View Roster
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Professor Content Upload block */}
      {user?.role?.toLowerCase() === "professor" && (
        <div className="glass-panel p-6 rounded-2xl mt-8 border-l-4 border-l-blue-500">
          <h3 className="text-xl font-semibold mb-4">Upload Course Material</h3>
          <p className="text-sm text-gray-400 mb-6">Upload PDFs or Notes to strictly train your Assistant Agent for these specific classes.</p>
          {classes.length > 0 ? (
            <>
              <div className="mb-4">
                <label className="block text-sm text-gray-400 mb-2">Select Class for Material Context</label>
                <select 
                  value={uploadClassCode} 
                  onChange={e => setUploadClassCode(e.target.value)}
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
              <FileUpload onUpload={handleProfUpload} />
            </>
          ) : (
            <p className="text-orange-400 font-medium">Please create a classroom first before uploading materials.</p>
          )}
        </div>
      )}

      {/* Student Submission block */}
      {user?.role?.toLowerCase() === "student" && (
        <div className="glass-panel p-6 rounded-2xl mt-8 border-l-4 border-l-purple-500">
          <h3 className="text-xl font-semibold mb-4">Submit Assignment for Review</h3>
          <p className="text-sm text-gray-400 mb-6">Upload your project or coursework directly to your classroom. Your Professor will review it via the Evaluation Agent.</p>
          {classes.length > 0 ? (
            <>
              <div className="mb-4">
                <label className="block text-sm text-gray-400 mb-2">Select Class for Submission</label>
                <select 
                  value={uploadClassCode} 
                  onChange={e => setUploadClassCode(e.target.value)}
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
              <FileUpload onUpload={handleStudentUpload} />
            </>
          ) : (
            <p className="text-orange-400 font-medium">Please join a classroom first before submitting an assignment.</p>
          )}
        </div>
      )}

      {/* Roster Modal */}
      {showRosterModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 p-8 rounded-2xl w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => setShowRosterModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl"
            >
              &times;
            </button>
            <h3 className="text-2xl font-bold mb-4">{currentRosterClass} Roster</h3>
            {roster.length === 0 ? (
              <p className="text-gray-400">No students enrolled yet.</p>
            ) : (
              <ul className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                {roster.map((studentName, idx) => (
                  <li key={idx} className="bg-white/5 p-3 rounded-lg border border-white/5 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-purple-500/30 flex items-center justify-center font-bold text-purple-300">
                      {studentName.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-gray-200">{studentName}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex justify-end">
              <button 
                onClick={() => setShowRosterModal(false)}
                className="bg-white/10 hover:bg-white/20 transition px-6 py-2 rounded-xl text-white font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}