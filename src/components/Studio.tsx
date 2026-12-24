export default function Studio() {
  return (
    <section className="studio" id="studio">
      <div className="studio-head">
        <h2 className="eyebrow">The studio</h2>
        <p>
          Talk to the people doing the work<span>.</span>
        </p>
      </div>
      <div className="editorial">
        <div className="wide">
          <img
            loading="lazy"
            src="/motion/studio.webp"
            alt="Black-and-white studio illustration of two designers at a desk overlooking the city"
          />
        </div>
        <div className="inset">
          <img
            loading="lazy"
            src="/motion/detail.webp"
            alt="A designer sketches a folded loop in pencil"
          />
        </div>
      </div>
      <div className="studio-body">
        <p>
          Devtrel is a new studio. Before you commit, talk directly with the people who would design
          and build your product.
        </p>
        <div>
          <p>
            Bring us one task that slows your team down. Ask how we’d approach it, what each person
            would handle and which decisions need your input.
          </p>
          <a className="under" href="/about">
            About Devtrel
          </a>
        </div>
      </div>
    </section>
  );
}
