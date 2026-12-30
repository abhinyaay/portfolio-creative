import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience } from "../data/content";

gsap.registerPlugin(ScrollTrigger);

const format = (n) => Math.round(n).toLocaleString("en-US");

export default function Experience() {
  const root = useRef(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray(".job").forEach((job) => {
        gsap.to(job.querySelectorAll(".r-up"), {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.05,
          ease: "expo.out",
          scrollTrigger: { trigger: job, start: "top 80%" },
        });

        // the numbers count up once; the markup already holds the final value
        job.querySelectorAll("[data-count]").forEach((el) => {
          const n = { v: 0 };
          gsap.to(n, {
            v: Number(el.dataset.count),
            duration: 1.6,
            ease: "power3.out",
            onUpdate: () => (el.textContent = format(n.v)),
            scrollTrigger: { trigger: job, start: "top 80%" },
          });
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section className="section shell" id="experience" ref={root}>
      <p className="eyebrow">Experience</p>
      <h2 className="section-title">
        What I do
        <br />
        <em>for a living.</em>
      </h2>

      {experience.map((job) => (
        <article className="job" key={job.org}>
          <header className="job__head">
            <div>
              <h3 className="job__role r-up">{job.role}</h3>
              <p className="job__org r-up">{job.org}</p>
            </div>
            <p className="job__when r-up">{job.when}</p>
          </header>

          <p className="job__summary r-up">{job.summary}</p>

          <dl className="job__stats">
            {job.stats.map((s) => (
              <div className="job__stat glass-lite r-up" key={s.label}>
                <dt>{s.label}</dt>
                <dd>
                  <span data-count={s.value}>{format(s.value)}</span>
                  {s.suffix}
                </dd>
              </div>
            ))}
          </dl>

          <ul className="job__points">
            {job.points.map((p) => (
              <li className="r-up" key={p.title}>
                <h4>{p.title}</h4>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
