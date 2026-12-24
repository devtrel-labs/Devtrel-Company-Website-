const deliverables = [
  {
    title: "Design files",
    description:
      "Your designer gets editable screens, components and styles to build new pages from the original layouts.",
  },
  {
    title: "Source code",
    description:
      "Your developers get the repository, setup guide and release instructions to run the software and publish updates.",
  },
  {
    title: "Account access",
    description:
      "You control your hosting and service accounts. We show you how to manage billing, invite people and revoke access.",
  },
];

export default function Handoff() {
  return (
    <section className="case-story" id="handoff" aria-labelledby="case-title">
      <div className="case-stage">
        <div className="case-visual">
          <img
            src="/story/folio/035.webp"
            loading="lazy"
            decoding="async"
            width={900}
            height={900}
            alt="Inside the Devtrel case are a design book, a drive and a key."
          />
          <canvas width={900} height={900} aria-hidden="true" />
          <div className="case-points">
            {deliverables.map(({ title }, i) => (
              <button
                type="button"
                key={title}
                aria-label={"Show " + title.toLowerCase()}
                aria-controls={"item-" + i}
              >
                <span>0{i + 1}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="case-copy">
          <h2 id="case-title" className="eyebrow">Project handoff</h2>
          <p className="case-lead">
            What you <span>get.</span>
          </p>
          <div className="case-list">
            {deliverables.map(({ title, description }, i) => (
              <article key={title}>
                <h3>
                  <button type="button" aria-controls={"item-" + i}>
                    <small>0{i + 1}</small>
                    {title}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      fill="none"
                    >
                      <path d="M4 12h16m-7-7 7 7-7 7" />
                    </svg>
                  </button>
                  <span>{title}</span>
                </h3>
                <div id={"item-" + i}>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
