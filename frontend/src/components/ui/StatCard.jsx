const StatCard = ({ icon, label, value, caption, tone = "blue" }) => (
  <article className="stat-card">
    <div className="stat-card-top">
      <span className={`stat-icon ${tone}`}>{icon}</span>
    </div>
    <p className="stat-label">{label}</p>
    <p className="stat-value">{value}</p>
    {caption && <p className="stat-caption">{caption}</p>}
  </article>
);

export default StatCard;
