type ProjectTechnologyBarProps = {
  projectName: string;
  technologies: readonly string[];
};

export function ProjectTechnologyBar({
  projectName,
  technologies,
}: ProjectTechnologyBarProps) {
  return (
    <div
      aria-label={`${projectName} technologies: ${technologies.join(
        ", ",
      )}`}
      className="project-technology-bar"
      data-project={projectName.toLowerCase()}
      role="group"
    >
      <div aria-hidden="true" className="project-technology-footer">
        <span className="project-technology-heading">Stack</span>

        <ul className="project-technology-list">
          {technologies.map((technology) => (
            <li className="project-technology-segment" key={technology}>
              <span className="project-technology-label">
                {technology}
              </span>
            </li>
          ))}
        </ul>

        <span className="project-technology-end" />
      </div>
    </div>
  );
}
