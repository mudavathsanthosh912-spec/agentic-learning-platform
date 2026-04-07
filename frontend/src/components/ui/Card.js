export default function Card({ children }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-md">
      {children}
    </div>
  );
}