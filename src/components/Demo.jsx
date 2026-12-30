import { useState } from "react";

/** A project recording. Nothing but the poster downloads until it is played. */
export default function Demo({ name, src, poster, caption, link }) {
  const [playing, setPlaying] = useState(false);

  return (
    <figure className="demo r-up">
      <div className="demo__frame">
        {playing ? (
          <video src={src} poster={poster} controls autoPlay muted loop playsInline aria-label={`${name} demo`} />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play the ${name} demo`}>
            <img src={poster} alt="" loading="lazy" width="1280" height="800" />
            <span className="demo__play glass" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path d="M8 5.5v13l10.5-6.5z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <figcaption>
        {caption}
        {link && (
          <>
            {" "}
            <a href={link.url} target="_blank" rel="noreferrer noopener">
              {link.label}
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}
