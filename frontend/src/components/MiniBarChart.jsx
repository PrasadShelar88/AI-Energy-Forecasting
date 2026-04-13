export default function MiniBarChart({ data = [] }) {
  const maxValue = Math.max(...data.map((item) => item.predicted_energy || 0), 1);

  return (
    <div className="mini-chart">
      <div className="mini-chart-bars">
        {data.map((item) => {
          const height = Math.max(12, (item.predicted_energy / maxValue) * 180);
          return (
            <div className="mini-bar-wrap" key={item.step}>
              <div
                className="mini-bar"
                style={{ height: `${height}px` }}
                title={`Step ${item.step}: ${item.predicted_energy}`}
              />
              <span className="mini-bar-label">{item.hour}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
