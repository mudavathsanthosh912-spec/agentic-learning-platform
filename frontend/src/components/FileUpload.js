import { useState } from "react";

export default function FileUpload({ onUpload }) {
  const [file, setFile] = useState(null);

  const handleFile = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file!");
      return;
    }

    if (onUpload) {
      const formData = new FormData();
      formData.append("file", file);
      await onUpload(formData);
      alert("File uploaded & evaluated successfully ✅");
    } else {
      console.log("Uploaded file:", file.name);
      alert("File uploaded successfully ✅ (UI only)");
    }
    setFile(null); // Reset after upload
  };

  return (
    <div
      className="border-2 border-dashed border-purple-500/50 p-8 rounded-2xl text-center bg-white/5 transition hover:bg-white/10"
    >
      <p className="text-gray-300 mb-2 font-medium tracking-wide">Drag & Drop or Click to Upload</p>

      <input
        type="file"
        onChange={handleFile}
        className="mt-2 block w-full text-sm text-gray-400
          file:mr-4 file:py-2 file:px-4
          file:rounded-xl file:border-0
          file:text-sm file:font-semibold
          file:bg-purple-600 file:text-white
          hover:file:bg-purple-500 cursor-pointer"
      />

      {file && (
        <p className="mt-4 text-sm font-bold text-white">
          Selected: {file.name}
        </p>
      )}

      <button
        onClick={handleUpload}
        className="mt-6 bg-purple-600 hover:bg-purple-500 transition px-8 py-3 rounded-xl font-bold shadow-lg shadow-purple-500/30 text-white w-full"
      >
        Upload File
      </button>
    </div>
  );
}