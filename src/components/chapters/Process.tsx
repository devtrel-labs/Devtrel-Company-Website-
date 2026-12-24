const stages = [
  {
    name: "Discover",
    image: "discover",
    src: "/story/faq/support.webp",
    size: 840,
    description:
      "Start with a consultation meeting. Tell us what slows your team down and we’ll agree on what a good result looks like.",
  },
  {
    name: "Plan",
    image: "plan",
    src: "/agency/process/plan.webp",
    size: 1400,
    description:
      "We map the steps with you. Review a clickable prototype, scope, price and timeline before we write code.",
  },
  {
    name: "Build",
    image: "build",
    src: "/agency/process/build.webp",
    size: 1400,
    description:
      "Try each feature on a working version as it’s built. We review progress together and refine it with your feedback.",
  },
  {
    name: "Launch",
    image: "launch",
    src: "/agency/process/launch.webp",
    size: 1400,
    description:
      "We test on real devices and show you the results. You choose when to go live, then we monitor, support and improve.",
  },
];

export default function Process() {
  return (
    <section id="process" className="make-story" aria-labelledby="make-title">
      <div className="make-stage">
        <header className="make-head">
          <h2 id="make-title" className="eyebrow">Our process</h2>
          <a className="under" href="/services#engagement">
            See how we work together
          </a>
        </header>
        <div className="make-script">
          {stages.map(({ name, image, src, size, description }) => (
            <article key={name} id={"stage-" + image}>
              <div className="make-caption">
                <h3>
                  {name}
                  <span>.</span>
                </h3>
                <p>{description}</p>
              </div>
              <figure>
                <img
                  alt=""
                  src={src}
                  width={size}
                  height={size}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </article>
          ))}
        </div>
        <div className="make-markers" role="group" aria-label="Process stages">
          {stages.map(({ name, image }, index) => (
            <button
              type="button"
              key={name}
              aria-controls={"stage-" + image}
              aria-pressed={index === 0}
            >
              <small>0{index + 1}</small>
              {name}
              <i />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
