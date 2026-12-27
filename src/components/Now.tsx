import { NOW_ITEMS, NOW_UPDATED } from '../data/now';

export function Now() {
  return (
    <section id="now" className="section">
      <div className="container">
        <div className="now-layout">
          <div>
            <h2 className="section-heading" style={{ marginBottom: '0.25rem' }}>
              Now
            </h2>
            <p className="now-date">{NOW_UPDATED}</p>
          </div>

          <ul className="now-list">
            {NOW_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
