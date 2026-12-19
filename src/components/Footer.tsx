export default function Footer() {
  return (
    <footer className="closer">
      <div className="close-pin">
        <div className="end-inner">
          <div className="end-copy">
            <h2>
              What are
              <br />
              you building<span>?</span>
            </h2>
            <div className="end-actions">
              <a className="primary" href="/contact#book">
                Book a consultation
              </a>
              <button className="under" type="button" data-open="brief">
                Or send a brief
              </button>
            </div>
          </div>
          <div className="knot" aria-hidden="true">
            <img src="/gold/frames/000.webp" width="1550" height="1550" alt="" loading="lazy" />
            <canvas></canvas>
          </div>
        </div>
        <div className="utilities">
          <a className="sig" href="#top" aria-label="Devtrel home" />
          <a href="/solutions">Solutions</a>
          <a href="/contact">Contact</a>
        </div>
      </div>
    </footer>
  );
}
