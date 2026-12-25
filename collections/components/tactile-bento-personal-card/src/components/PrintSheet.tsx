import { content } from '../content';

export default function PrintSheet() {
  const { profile, print, projects, career, skills } = content;
  return (
    <main className="print-sheet" aria-label={content.print.ariaLabel}>
      <header className="print-header">
        <div>
          <p className="print-kicker">{print.eyebrow}</p>
          <h1>{profile.name}</h1>
          <p className="print-role">{profile.role}</p>
        </div>
        <div className="print-contact">
          <p>{profile.email}</p>
          <p>{profile.website.replace('https://', '')}</p>
          <p>{profile.location} · {profile.handle}</p>
        </div>
      </header>

      <section className="print-section">
        <h2>{print.summaryTitle}</h2>
        <p>{print.summary}</p>
        <p className="print-availability">{print.availability}</p>
      </section>

      <section className="print-section">
        <h2>{print.workTitle}</h2>
        <div className="print-project-grid">
          {[projects.chroma, projects.pulse].map((project) => (
            <article key={project.title}>
              <h3>{project.title} — {project.subtitle}</h3>
              <p>{project.description}</p>
              <p className="print-meta">{project.metric}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="print-section">
        <h2>{print.experienceTitle}</h2>
        <div className="print-timeline">
          {career.roles.map((item) => (
            <article key={item.years}>
              <p className="print-years">{item.years}</p>
              <div><h3>{item.role}</h3><p>{item.company}</p></div>
          </article>
          ))}
        </div>
      </section>

      <section className="print-section print-bottom">
        <div>
          <h2>{print.skillsTitle}</h2>
          <p>{skills.items.map((item) => item.name).join(' · ')}</p>
        </div>
        <div>
          <h2>{print.contactTitle}</h2>
          <p>{profile.email}<br />{profile.website.replace('https://', '')}<br />{profile.handle}</p>
        </div>
      </section>
      <footer className="print-footer">{print.footer}</footer>
    </main>
  );
}
