import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import useMergedPulls, { pullsUrl } from "../hooks/useMergedPulls";

gsap.registerPlugin(ScrollTrigger);

export default function OpenSource() {
  const root = useRef(null);
  const { total, projects } = useMergedPulls();

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(".oss", {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".oss", start: "top 85%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="section shell" ref={root}>
      <p className="eyebrow">Open source</p>
      <h2 className="section-title">
        {total} pull requests,
        <br />
        <em>merged by strangers.</em>
      </h2>

      <div className="oss r-up">
        <ul>
          {projects.slice(0, 6).map((p) => (
            <li key={p.repo}>
              <a href={p.url} target="_blank" rel="noreferrer noopener">
                <span className="oss__count">{p.count}</span>
                <span className="oss__repo">{p.repo}</span>
                <span className="oss__latest">{p.latest}</span>
              </a>
            </li>
          ))}
        </ul>
        <a className="link-arrow" href={pullsUrl} target="_blank" rel="noreferrer noopener">
          See them on GitHub →
        </a>
      </div>
    </section>
  );
}
