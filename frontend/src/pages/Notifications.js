import { useState, useEffect } from "react";
import { fetchMyNotifications, broadcastNotification, fetchMyClasses } from "../api";

export default function Notifications() {
  const user = JSON.parse(localStorage.getItem("user"));
  const isProfessor = user?.role?.toLowerCase() === "professor";

  const [notifications, setNotifications] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClassCode, setSelectedClassCode] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  useEffect(() => {
    loadNotifications();
    if (isProfessor) {
      loadClasses();
    }
  }, [isProfessor]);

  async function loadNotifications() {
    const data = await fetchMyNotifications();
    setNotifications(data.notifications || []);
  }

  async function loadClasses() {
    const data = await fetchMyClasses();
    const classList = Array.isArray(data) ? data : [];
    setClasses(classList);
    if (classList.length > 0) {
      setSelectedClassCode(classList[0].class_code || classList[0].code);
    }
  }

  const handleBroadcast = async () => {
    if (!broadcastMessage.trim()) return alert("Enter a message");
    if (!selectedClassCode) return alert("Select a class");

    setIsBroadcasting(true);
    const result = await broadcastNotification(selectedClassCode, broadcastMessage);
    if (result) {
      alert("Notification broadcasted successfully to all students in the class!");
      setBroadcastMessage("");
    } else {
      alert("Failed to send notification.");
    }
    setIsBroadcasting(false);
  };

  const groupedNotifications = {};
  notifications.forEach(n => {
      let groupName = "General Alerts";
      if (n.class_name) {
          groupName = n.class_subject ? `${n.class_name} (${n.class_subject})` : n.class_name;
      } else if (n.class_code) {
          groupName = n.class_code;
      }
      
      if(!groupedNotifications[groupName]) groupedNotifications[groupName] = [];
      groupedNotifications[groupName].push(n);
  });

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold gradient-text mb-6">Notifications</h2>

      {/* Professor Broadcast Engine */}
      {isProfessor && (
        <div className="glass-panel p-6 rounded-2xl max-w-3xl mb-8 border-l-4 border-l-blue-500">
          <h3 className="text-xl font-bold mb-2">Broadcast to Class</h3>
          <p className="text-sm text-gray-400 mb-6">Send a direct notification to all students enrolled in a specific class.</p>
          
          {classes.length > 0 ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Select Classroom</label>
                <select 
                  value={selectedClassCode} 
                  onChange={e => setSelectedClassCode(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition text-gray-200"
                >
                  {classes.map((cls, i) => (
                    <option key={i} value={cls.class_code || cls.code} className="bg-gray-800 text-white">
                      {cls.name} ({cls.class_code || cls.code})
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm text-gray-400 mb-2">Message</label>
                <textarea 
                  value={broadcastMessage}
                  onChange={e => setBroadcastMessage(e.target.value)}
                  placeholder="Important update..."
                  className="w-full h-24 bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition resize-none"
                />
              </div>

              <div className="flex justify-end">
                <button 
                  onClick={handleBroadcast}
                  disabled={isBroadcasting}
                  className="bg-blue-600 hover:bg-blue-500 transition px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 text-white disabled:opacity-50"
                >
                  {isBroadcasting ? "Sending..." : "Push Broadcast"}
                </button>
              </div>
            </div>
          ) : (
             <p className="text-orange-400">Please create a classroom first before broadcasting.</p>
          )}
        </div>
      )}

      {/* Inbox */}
      <h3 className="text-xl font-bold mb-4">Inbox</h3>
      <div className="glass-panel p-6 rounded-2xl max-w-3xl space-y-6">
        {Object.keys(groupedNotifications).length === 0 ? (
          <p className="text-gray-400">You're all caught up! No notifications right now.</p>
        ) : (
          Object.entries(groupedNotifications).map(([groupName, groupNotifs]) => (
            <div key={groupName} className="mb-4">
              <h4 className="text-lg font-bold text-gray-300 mb-3 border-b border-white/10 pb-2">{groupName}</h4>
              <div className="space-y-4">
                {groupNotifs.map((n, i) => (
                  <div key={n.id || i} className="bg-white/5 p-4 rounded-xl border-l-4 border-purple-500 transition hover:bg-white/10 flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-lg mb-1">Alert</h4>
                      <p className="text-gray-400 text-sm">{n.message}</p>
                    </div>
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{n.is_read ? 'READ' : 'NEW'}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}