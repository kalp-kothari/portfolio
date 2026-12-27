export function Hero() {
  return (
    <section id="top" className="intro">
      <div className="container">
        <h1 className="intro-title">Hi, I&apos;m Kalp.</h1>
        <p className="intro-copy">
          I&apos;m a second-year Computer Science (Data Science) student at SRMIST. I learn
          by building small software — mostly backends and prototypes — and figuring out why
          they break.
        </p>

        <div className="intro-links">
          <a className="btn btn-solid" href="#work">
            See the projects ↓
          </a>
          <a className="link" href="#contact">
            Say hello →
          </a>
        </div>

        <p className="intro-lately">
          <strong>Lately:</strong> getting better at backend fundamentals and planning a
          small Q&amp;A tool over my own project notes.
        </p>
      </div>
    </section>
  );
}
