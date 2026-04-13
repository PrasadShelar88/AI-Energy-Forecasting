export default function SectionCard({ title, children, action }) {
  return (
    <section className="card section-card">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
        </div>
        {action ? <div>{action}</div> : null}
      </div>
      <div>{children}</div>
    </section>
  );
}
