export default function Badge({ text, type }) {
  const colors = {
    success: "bg-green-500/20 text-green-400",
    warning: "bg-yellow-500/20 text-yellow-400",
    info: "bg-blue-500/20 text-blue-400"
  };

  return (
    <span className={`px-3 py-1 text-xs rounded-full ${colors[type]}`}>
      {text}
    </span>
  );
}