import { PROFILE } from '../data/profile';

export function About() {
  return (
    <section id="about" className="section">
      <div className="container">
        <div className="about-layout">
          <h2 className="section-heading" style={{ marginBottom: 0 }}>
            About
          </h2>

          <div className="about-body">
            <p>
              I&apos;m studying Computer Science &amp; Engineering (Data Science) at SRMIST,
              KTR, currently in my second year.
            </p>
            <p>
              I&apos;m a software developer who works across frontend, backend, and AI —
              comfortable jumping into whatever a project needs and learning new tools as I
              go. I like building things small enough that I can understand how every part
              connects. When I use AI assistance while building or exploring an idea, I try
              to say so plainly instead of pretending otherwise.
            </p>
            <p>
              Outside coursework and coding, I like tinkering with small side ideas and
              paying attention to how everyday software and interfaces feel to use.
            </p>

            <dl className="about-facts">
              <div>
                <dt>Degree</dt>
                <dd>{PROFILE.education}</dd>
              </div>
              <div>
                <dt>Based</dt>
                <dd>{PROFILE.location}</dd>
              </div>
              <div>
                <dt>Used in projects</dt>
                <dd>Python, TypeScript, JS, Express, PostgreSQL, Prisma, React, Next.js</dd>
              </div>
              <div>
                <dt>Note</dt>
                <dd>Listed tools reflect project usage, not claims of mastery.</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
