type HeroTitleProps = {
  name: string;
  role: string;
};

export function HeroTitle({ name, role }: HeroTitleProps) {
  const roleLines = role.toUpperCase().split(" ");

  return (
    <div className="hero-title-stage">
      <span className="visually-hidden" id="home-role">
        {role}
      </span>

      <div className="hero-role-display">
        {roleLines.map((roleLine, index) => (
          <span
            aria-hidden="true"
            className="hero-role-line"
            key={roleLine}
          >
            {roleLine}
            {index < roleLines.length - 1 ? " " : ""}
          </span>
        ))}

        <h1 aria-describedby="home-role" id="home-title">
          <span className="visually-hidden">{name}</span>

          {Array.from(name).map((character, index) => (
            <span
              aria-hidden="true"
              className="hero-name-character"
              key={`${character}-${index}`}
            >
              {character === " " ? "\u00a0" : character}
            </span>
          ))}
        </h1>
      </div>
    </div>
  );
}
