import { HeroAnimationController } from "./HeroAnimationController";
import { HeroIntroWindow } from "./HeroIntroWindow";
import { HeroTitle } from "./HeroTitle";
import { HeroToolboxWindow } from "./HeroToolboxWindow";
import { PortfolioProjectFeature } from "./PortfolioProjectFeature";
import { ProjectsTitle } from "./ProjectsTitle";
import {
  homeHero,
  projectsSection,
  type HeroAction,
} from "@/lib/home";
import { siteContact, siteMeta } from "@/lib/site";

export function HomePage() {
  return (
    <>
      <main className="personal-page" id="main-content">
        <HeroSection />
        <ProjectsSection />
      </main>
      <FooterContact />
    </>
  );
}

function HeroSection() {
  return (
    <section className="personal-hero" aria-labelledby="home-title">
      <HeroAnimationController>
        <div className="hero-primary-screen">
          <div className="hero-topbar">
            <HeroActionPanel actions={homeHero.actions} />
            <HeroIntroWindow
              about={homeHero.about}
              domain={homeHero.eyebrow}
              introductionLines={homeHero.introduction}
            />
          </div>

          <HeroTitle name={homeHero.title} role={siteMeta.role} />
        </div>
        <HeroToolboxWindow
          technologies={homeHero.toolbox.technologies}
          title={homeHero.toolbox.title}
        />
      </HeroAnimationController>
    </section>
  );
}

function ProjectsSection() {
  return (
    <section
      className="projects-section"
      id="projects"
      aria-labelledby="projects-title"
    >
      <div className="projects-heading">
        <ProjectsTitle title={projectsSection.title} />
      </div>

      <div className="project-list">
        {projectsSection.projects.map((project) => (
          <PortfolioProjectFeature
            key={project.name}
            project={project}
          />
        ))}
      </div>
    </section>
  );
}

function FooterContact() {
  return (
    <footer className="footer-contact" id="contact">
      <span className="footer-contact-label">contact</span>
      <a href={siteContact.email.href}>{siteContact.email.label}</a>
    </footer>
  );
}

function HeroActionPanel({ actions }: { actions: readonly HeroAction[] }) {
  return (
    <nav className="hero-actions" aria-label="Primary portfolio actions">
      <div className="hero-action-links">
        {actions.map((action) => (
          <span className="hero-action-item" key={action.label}>
            <a
              aria-label={action.label}
              data-hero-reveal
              href={action.href}
              target={action.opensNewTab ? "_blank" : undefined}
              rel={action.opensNewTab ? "noopener noreferrer" : undefined}
            >
              {action.label}
            </a>
            {action.displayValue && (
              <span
                aria-hidden="true"
                className="hero-action-output"
                data-hero-reveal
              >
                &gt; {action.displayValue}
              </span>
            )}
          </span>
        ))}
      </div>
    </nav>
  );
}
