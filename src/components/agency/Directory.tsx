import { directory } from "./links";
export default function Directory() {
  return (
    <footer className="dt-directory" aria-label="Explore Devtrel">
      <div className="dt-links">
        {directory.map(([group, links]) => (
          <div key={group}>
            <h2>{group}</h2>
            {links.map(([name, url]) => (
              <a key={url} href={url}>
                {name}
              </a>
            ))}
          </div>
        ))}
      </div>
      <div className="dt-sign">
        <a aria-label="Devtrel home" href="/">
          <img src="/motion/word.svg" alt="Devtrel" width="3015" height="711" loading="lazy" />
        </a>
        <p>Development without limits</p>
      </div>
      <div className="dt-credit">
        <span>© 2026 DevTrel Technologies</span>
        <a href="#site-start">Back to top</a>
      </div>
    </footer>
  );
}
