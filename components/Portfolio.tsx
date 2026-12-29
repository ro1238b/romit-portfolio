"use client";

import { useMemo, useState } from "react";
import type { Content, Project } from "@/lib/types";

const navIds = ["about", "skills", "education", "projects", "interest", "experience", "recommendation"];

function ExternalLink({ href, children }: { href?: string; children: React.ReactNode }) {
  if (!href) return null;
  return <a href={href} target="_blank" rel="noreferrer" className="text-link">{children}</a>;
}

function ProjectCard({ project }: { project: Project }) {
  const highlights = project.highlights?.length ? project.highlights : (project.bullets || []);
  const isPublicExample = project.githubUrl?.includes("/applied-ai-workflows/");
  const hasPublicMaterial = project.liveUrl || project.githubUrl || project.videoUrl || project.modelUrl;

  return (
    <article className="project-card" style={{ minWidth: 0, overflowWrap: "anywhere" }}>
      <div className="project-top">
        <div>
          {project.category && <span className="eyebrow">{project.category}</span>}
          <h3>{project.name}</h3>
        </div>
      </div>
      {project.description && <p className="muted">{project.description}</p>}
      {project.videoUrl && (
        <div className="project-video-preview">
          <video src={project.videoUrl} controls playsInline preload="metadata" aria-label={project.name + " demonstration video"} />
        </div>
      )}
      {highlights.length > 0 && (
        <div className="project-details">
          {highlights.map((h, i) => <p key={i}>• {h}</p>)}
        </div>
      )}
      <div className="chips">
        {(project.tech || []).map((t) => <span key={t}>{t}</span>)}
      </div>
      {isPublicExample && <p className="muted">Public runnable example: synthetic data and an independent, simplified implementation.</p>}
      {!hasPublicMaterial && <p className="muted">Public source or demonstration not currently available.</p>}
      <div className="project-links" style={{ flexWrap: "wrap" }}>
        <ExternalLink href={project.liveUrl}>Live demo ↗</ExternalLink>
        <ExternalLink href={project.githubUrl}>{isPublicExample ? "Runnable source ↗" : "GitHub ↗"}</ExternalLink>
        <ExternalLink href={project.videoUrl}>Watch demonstration ↗</ExternalLink>
        <ExternalLink href={project.modelUrl}>Model ↗</ExternalLink>
      </div>
    </article>
  );
}

export default function Portfolio({ content }: { content: Content }) {
  const [menu, setMenu] = useState(false);
  const allProjects = useMemo(() => {
    const experienceProjects = content.experience.flatMap((e) => e.projects);
    return [...content.projects, ...experienceProjects.filter((p) => p.name !== "AI Library Assistant")];
  }, [content]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenu(false);
  };

  return (
    <main>
      <header className="site-header">
        <div className="container nav-wrap">
          <a className="brand" href="#home">RB<span>.</span></a>
          <button className="mobile-menu" aria-label="Toggle navigation" aria-expanded={menu} onClick={() => setMenu(!menu)}>☰</button>
          <nav className={menu ? "nav open" : "nav"}>
            {navIds.map((id) => (
              <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>
                {content.labels[id as keyof typeof content.labels]}
              </a>
            ))}
          </nav>
          <a className="resume-btn" href={content.contact.resumeUrl || "#contact"} target={content.contact.resumeUrl ? "_blank" : undefined}>
            DOWNLOAD RESUME
          </a>
        </div>
      </header>

      <section id="home" className="hero section">
        <div className="container hero-grid">
          <div className="portrait-wrap">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="portrait-card">
              <img src={content.hero.photo} alt="AI and data intelligence artwork" />
            </div>
          </div>
          <div className="hero-copy">
            {/* <p className="eyebrow">{content.hero.tagline}</p> */}
            <h1 className="hero-title" style={{ whiteSpace: "normal", overflowWrap: "anywhere" }}>
              <span className="hero-greeting">{content.hero.greeting}</span>
              </h1>
            <div className="role">{content.hero.role}</div>
            <div className="hero-actions">
              <a className="primary" href="#projects">VIEW PROJECTS</a>
              <a className="secondary" href="#contact">GET IN TOUCH</a>
            </div>
          </div>
        </div>
      </section>


      <section id="about" className="section about-section">
  <div className="container about-modern">

    {/* <div className="about-number">01</div> */}

    <div className="about-header">
      <span className="section-label">{content.labels.about}</span>
      <span className="about-line" />
      <span className="about-caption">THE WAY I THINK</span>
    </div>

    <div className="about-layout">

      <div className="about-quote-wrap">
        <div className="about-quote-mark">“</div>

        <h2 className="about-quote">
          {content.about.quote}
        </h2>

        <div className="about-accent" />
      </div>

      <div className="about-story">

        <article className="about-block">
          <div className="about-block-number">01</div>
          <div>
            <h3>HOW I THINK</h3>
            <p>{content.about.paragraphs[0]}</p>
          </div>
        </article>

        {content.about.paragraphs[1] && (
          <article className="about-block">
            <div className="about-block-number">02</div>
            <div>
              <h3>WHAT DRIVES ME</h3>
              <p>{content.about.paragraphs[1]}</p>
            </div>
          </article>
        )}

        {content.about.paragraphs[2] && (
          <article className="about-block">
            <div className="about-block-number">03</div>
            <div>
              <h3>WHAT I BUILD</h3>
              <p>{content.about.paragraphs[2]}</p>
            </div>
          </article>
        )}

      </div>

    </div>
  </div>
</section>

      <section id="skills" className="section">
        <div className="container">
          <div className="section-heading"><span>{content.labels.skills}</span><i /></div>
          <div className="skill-grid">
            {content.skills.groups.map((g) => (
              <div className="skill-group" key={g.name}>
                <h3>{g.name}</h3>
                <div className="chips">{g.items.map((x) => <span key={x}>{x}</span>)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="experience" className="section">
        <div className="container">
          <div className="section-heading"><span>{content.labels.experience}</span><i /></div>
          <div className="timeline">
            {content.experience.map((e) => (
              <article className="timeline-item" key={`${e.company}-${e.dates}`}>
                <div className="timeline-dot" />
                <div className="experience-card">
                  <div className="experience-head">
                    <div><h2>{e.company}</h2><p>{e.role}</p></div>
                    <div className="date">{e.location}<br/>{e.dates}</div>
                  </div>
                  {e.projects.map((p) => (
                    <div className="work-project" key={p.name}>
                      <h3>{p.name}</h3>
                      {(p.highlights || p.bullets || []).map((b, i) => (
  <p key={i}>• {b}</p>
))}

<div className="chips">
  {(p.tech || []).map((t) => (
    <span key={t}>{t}</span>
  ))}
</div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="education" className="section">
        <div className="container">
          <div className="section-heading"><span>{content.labels.education}</span><i /></div>
          <div className="education-grid">
            {content.education.map((e) => (
              <article className="education-card" key={e.degree}>
                <div className="date">{e.dates}</div>
                <h2>{e.degree}</h2>
                <h3>{e.institution}</h3>
                <p>{e.description}</p>
                <p>{e.extra}</p>
                <div className="chips">{e.keyAreas.map((a) => <span key={a}>{a}</span>)}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="projects" className="section">
        <div className="container">
          <div className="section-heading"><span>{content.labels.projects}</span><i /></div>
          <div className="project-grid">{allProjects.map((p, i) => <ProjectCard key={`${p.name}-${i}`} project={p} />)}</div>
        </div>
      </section>

      <section id="interest" className="section">
        <div className="container">
          <div className="section-heading"><span>{content.labels.interest}</span><i /></div>
          <div className="interest-grid">
            {content.interests.map((item) => (
              <article className="interest-card" key={item.name}>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="recommendation" className="section">
        <div className="container panel recommendation">
          <div>
            <div className="section-label">{content.labels.recommendation}</div>
            <h2>{content.contact.recommendationText}</h2>
          </div>
          <ExternalLink href={content.contact.recommendationUrl}>VIEW RECOMMENDATION ↗</ExternalLink>
        </div>
      </section>

      <section id="story" className="section">
        <div className="container panel story">
          <div className="section-label">{content.labels.story}</div>
          <p>{content.story}</p>
        </div>
      </section>

      <section id="contact" className="section contact-section">
        <div className="container contact">
          <div>
            <div className="section-label">GET IN TOUCH</div>
            <h2>Let’s build something intelligent.</h2>
          </div>
          <div className="contact-links">
            <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>
            <span>{content.contact.phone}</span>
            <ExternalLink href={content.contact.linkedin}>LinkedIn ↗</ExternalLink>
            <ExternalLink href={content.contact.github}>GitHub ↗</ExternalLink>
          </div>
        </div>
      </section>

      <footer>© {new Date().getFullYear()} Romit Bhattacharjee. All rights reserved.</footer>
    </main>
  );
}
