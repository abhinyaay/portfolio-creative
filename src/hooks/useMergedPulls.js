import { useEffect, useState } from "react";
import { openSource } from "../data/content";

const QUERY = `author:${openSource.user} type:pr is:merged -user:${openSource.user} merged:>=${openSource.since}`;
const KEY = "ak-pulls";
const FRESH = 10 * 60e3; // anonymous GitHub search is rate limited, so don't ask often

export const pullsUrl = `https://github.com/search?type=pullrequests&q=${encodeURIComponent(QUERY)}`;

// "[ISSUE #12]♻️Rename x" → "Rename x"
const tidy = (s) =>
  s
    .replace(/^\s*\[ISSUE #\d+\]\s*/i, "")
    .replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "")
    .replace(/\s*\(#\d+\)\s*$/, "");

/**
 * Merged pull requests in other people's projects, grouped by project.
 * Shows the snapshot in content.js at once, then swaps in GitHub's live answer
 * if there is one.
 */
export default function useMergedPulls() {
  const [data, setData] = useState(openSource.snapshot);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY));
      if (saved && Date.now() - saved.at < FRESH) {
        setData(saved.data);
        return;
      }
    } catch {
      // storage blocked or unreadable: just ask GitHub
    }

    const ctl = new AbortController();
    fetch(`https://api.github.com/search/issues?per_page=100&sort=created&q=${encodeURIComponent(QUERY)}`, {
      signal: ctl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((res) => {
        if (!res.items?.length) return;
        const groups = new Map();
        for (const p of res.items) {
          const repo = p.repository_url.split("/repos/")[1];
          const g = groups.get(repo) ?? { repo, count: 0, latest: tidy(p.title), url: p.html_url };
          g.count += 1;
          groups.set(repo, g);
        }
        const live = {
          total: res.total_count,
          projects: [...groups.values()].sort((a, b) => b.count - a.count),
        };
        setData(live);
        try {
          sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: live }));
        } catch {
          // nothing to do: it is only a cache
        }
      })
      .catch(() => {}); // offline or rate limited: the snapshot stays up

    return () => ctl.abort();
  }, []);

  return data;
}
