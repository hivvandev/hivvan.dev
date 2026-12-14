import { ProjectEditorialSummary } from "./ProjectEditorialSummary";
import { ProjectMediaViewer } from "./ProjectMediaViewer";
import { ProjectTechnicalIndex } from "./ProjectTechnicalIndex";
import { ProjectTechnologyBar } from "./ProjectTechnologyBar";
import type { PortfolioProject } from "@/lib/home";

type PortfolioProjectFeatureProps = {
  project: PortfolioProject;
};

export function PortfolioProjectFeature({
  project,
}: PortfolioProjectFeatureProps) {
  return (
    <article
      className="project-entry"
      data-media-position={project.mediaPosition}
      data-project-entry={project.name.toLowerCase()}
    >
      <div className="project-editorial-layout">
        <header
          className="project-heading project-editorial-heading"
          data-summary-layout={project.summary.layout}
        >
          <div className="project-title-row">
            <h3>{project.name}</h3>
            <p className="project-status">{project.status}</p>
            {project.repositoryUrl && (
              <a
                className="project-repository"
                href={project.repositoryUrl}
                aria-label={`View ${project.name} on GitHub`}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>

          <ProjectEditorialSummary
            projectName={project.name}
            summary={project.summary}
          />
        </header>

        <ProjectMediaViewer
          previewFit={project.mediaPreviewFit}
          projectMedia={project.projectMedia}
          projectName={project.name}
        />

        <ProjectTechnicalIndex
          topics={project.technicalTopics}
          projectName={project.name}
        />

        <ProjectTechnologyBar
          projectName={project.name}
          technologies={project.technologies}
        />
      </div>
    </article>
  );
}
