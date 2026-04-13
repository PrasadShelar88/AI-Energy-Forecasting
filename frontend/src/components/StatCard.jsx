export default function StatCard({ title, value, subtitle, accent = "blue" }) {
  return (
    <div className={`card stat-card accent-${accent}`}>
      <div className="stat-top">
        <span className="stat-title">{title}</span>
      </div>
      <div className="stat-value">{value}</div>
      {subtitle ? <div className="stat-subtitle">{subtitle}</div> : null}
    </div>
  );
}
