"use client";

import { useEffect, useState } from "react";

// A local booking example. No customer data, network calls or production metrics.
function sampleBooking() {
  const saved = new Map<string, { time: string; owner: string }>();
  let online = true;
  let draft: { time: string; owner: string } | undefined;
  function submit(id: string) {
    if (!online || !draft || saved.has(id)) return;
    saved.set(id, { ...draft });
  }
  return {
    write(time: string) {
      draft = { time, owner: "guest" };
    },
    submit,
    disconnect() {
      online = false;
    },
    reconnect() {
      online = true;
    },
    read(id: string, user: string) {
      const entry = saved.get(id);
      return entry?.owner === user ? entry : undefined;
    },
    count: () => saved.size,
  };
}
const checks = [
  {
    action: "Submit twice",
    result: "One booking",
    icon: "M7 9V6a5 5 0 0 1 10 0v3M9.5 12V6a2.5 2.5 0 0 1 5 0v6l2.5-1c3 0 3 2 2.5 4L17 22H9l-5-8a2 2 0 0 1 3-2l2.5 2Z",
    run() {
      const flow = sampleBooking();
      flow.write("09:00");
      flow.submit("A");
      flow.submit("A");
      return flow.count() === 1;
    },
  },
  {
    action: "Lose signal",
    result: "Draft kept",
    icon: "M2 3l20 18M3 10a15 15 0 0 1 4-2M10 7a15 15 0 0 1 11 3M6 14q3-2.5 6-2.5M9 18q3-2.5 6 0M12 21h.1",
    run() {
      const flow = sampleBooking();
      flow.write("10:30");
      flow.disconnect();
      flow.submit("B");
      if (flow.count()) return false;
      flow.reconnect();
      flow.submit("B");
      return flow.read("B", "guest")?.time === "10:30";
    },
  },
  {
    action: "Switch user",
    result: "Details hidden",
    icon: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
    run() {
      const flow = sampleBooking();
      flow.write("11:00");
      flow.submit("C");
      return !!flow.read("C", "guest") && !flow.read("C", "other");
    },
  },
];

function TestDevice() {
  const [results, setResults] = useState<boolean[]>([]);
  const [running, setRunning] = useState(false);
  const index = results.length;
  const done = index === checks.length;
  const passed = results.filter(Boolean).length;
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(
      () => {
        const result = checks[index].run();
        setResults((previous) => [...previous, result]);
        if (index === checks.length - 1) setRunning(false);
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520,
    );
    return () => window.clearTimeout(timer);
  }, [running, index]);

  return (
    <div className="quality-rig">
      <div className="quality-device">
        <img
          alt=""
          width={1480}
          height={1480}
          src="/agency/bench.webp"
          loading="lazy"
          decoding="async"
        />
        <div className="quality-glass">
          <div className="quality-header">
            <strong>Sample booking</strong>
            <span aria-live="polite">
              {done ? passed + "/3 passed" : running ? "Testing…" : "Ready"}
            </span>
          </div>
          {checks.map(({ action, result, icon }, i) => (
            <div
              key={action}
              className="quality-row"
              data-running={running && i === index}
              data-result={results[i]}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={icon} />
              </svg>
              <b>{action}</b>
              <span>{results[i] === false ? "Failed" : result}</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="12" r="10" />
                {results[i] && <path d="m7 12 3.4 3.4 6.7-7" />}
              </svg>
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={running}
          onClick={() => {
            setResults([]);
            setRunning(true);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
            <path d="M6 3v18l15-9z" />
          </svg>
          {running ? "Running…" : done ? "Run again" : "Run tests"}
        </button>
      </div>
    </div>
  );
}

export default function Quality() {
  return (
    <section className="quality" id="standards" aria-labelledby="quality-title">
      <div className="quality-intro">
        <h2 id="quality-title">Our standards</h2>
        <p className="quality-head">
          What we <span>test.</span>
        </p>
        <p className="quality-copy">
          A customer submits twice. The signal drops. Someone else signs in. We check how your
          software handles each situation before launch.
        </p>
        <p className="quality-copy">Run the three checks on a sample booking.</p>
        <a className="under" href="/solutions">
          See solution blueprints
        </a>
      </div>
      <TestDevice />
    </section>
  );
}
