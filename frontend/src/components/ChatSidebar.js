import { useEffect, useState } from "react";
import { getHistory, deleteHistory } from "../api";

export default function ChatSidebar({ onSelect }) {
  const [history, setHistory] = useState([]);

  const loadHistory = async () => {
    const data = await getHistory();
    setHistory(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="w-64 bg-gray-900 p-4 text-white">
      <h2 className="text-lg font-bold mb-4">Chats</h2>

      <button
        onClick={deleteHistory}
        className="bg-red-500 px-2 py-1 rounded mb-4"
      >
        Clear
      </button>

      <div className="space-y-2">
        {history.length === 0 && (
          <p className="text-gray-400">No chats yet</p>
        )}

        {history.map((chat, i) => (
          <div
            key={i}
            onClick={() => onSelect(chat)}
            className="p-2 bg-gray-800 rounded cursor-pointer hover:bg-gray-700"
          >
            {chat.message?.slice(0, 20)}...
          </div>
        ))}
      </div>
    </div>
  );
}