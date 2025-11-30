const PrecautionList = ({ guides, activeType }) => {
  if (!guides || guides.length === 0) {
    return (
      <section className="card precautions-card">
        <h2>Preparedness Tips</h2>
        <p className="muted-text">No precaution data available. Stay tuned to official advisories.</p>
      </section>
    );
  }

  const selectedGuide = activeType
    ? guides.find((guide) => guide.type === activeType) || guides[0]
    : guides[0];

  return (
    <section className="card precautions-card">
      <header className="precaution-header">
        <h2>{selectedGuide.title}</h2>
        <span className="muted-text">Updated safety checklist</span>
      </header>
      <ul className="precaution-list">
        {selectedGuide.items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </section>
  );
};

export default PrecautionList;





