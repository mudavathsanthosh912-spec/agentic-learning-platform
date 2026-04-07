import { useState } from "react";

export default function Topbar() {
  const [role, setRole] = useState("Professor");

  return (
    <div style={{
      height: "60px",
      background: "#1e293b",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 20px",
      borderBottom: "1px solid #334155"
    }}>

      {/* LEFT */}
      <h2 style={{ color: "#6366f1" }}>AgenticLearn</h2>

      {/* CENTER TOGGLE */}
      <div style={{
        display: "flex",
        gap: "10px",
        background: "#334155",
        padding: "5px",
        borderRadius: "20px"
      }}>
        <button
          onClick={() => setRole("Professor")}
          style={{
            padding: "6px 15px",
            borderRadius: "20px",
            border: "none",
            background: role === "Professor" ? "#6366f1" : "transparent",
            color: "white",
            cursor: "pointer"
          }}
        >
          Professor View
        </button>

        <button
          onClick={() => setRole("Student")}
          style={{
            padding: "6px 15px",
            borderRadius: "20px",
            border: "none",
            background: role === "Student" ? "#6366f1" : "transparent",
            color: "white",
            cursor: "pointer"
          }}
        >
          Student View
        </button>
      </div>

      {/* RIGHT PROFILE */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{
          width: "35px",
          height: "35px",
          borderRadius: "50%",
          background: "#6366f1",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
          DP
        </div>
        <span>Dr. Priya</span>
      </div>

    </div>
  );
}