"use client";

import { useEffect, useRef, useState } from "react";

import styles from "./map.module.css";
import {
  COL_PITCH, EDGES, MAP_H, MAP_W, NODE_H, NODE_W, QUESTIONS, ROW_PITCH, STATIONS,
  type EdgeId, type StationId,
} from "./pipeline-data";

type View = "answer" | "walk" | "map";

// Bernardo's font set (Dec 25 2026): Anton for big display type, Archivo for
// body text, JetBrains Mono for labels and small text.
const FONTS =
  "https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap";
type Theme = "light" | "dark";

/**
 * Widget mode's contract with the page that frames it. Messages are plain
 * objects, and the widget only ever talks to its own parent window.
 *
 * Host to widget:  { type: "ask-the-map:theme", theme: "light" | "dark" }
 * Widget to host:  { type: "ask-the-map:ready" } once, then
 *                  { type: "ask-the-map:height", height: <px> } whenever its
 *                  content changes height, so the host can size the frame.
 *
 * The first theme can also ride in the address: /map/embed?theme=dark.
 * With neither, the widget follows the visitor's OS setting.
 */
function useHostTheme(embed: boolean): Theme {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    if (!embed) return;
    const asked = new URLSearchParams(window.location.search).get("theme");
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    let told = asked === "light" || asked === "dark";
    // Read once on mount: the address and the OS setting only exist in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(told ? (asked as Theme) : media.matches ? "dark" : "light");

    function onMessage(event: MessageEvent) {
      if (event.source !== window.parent) return;
      const data = event.data as { type?: unknown; theme?: unknown } | null;
      if (data?.type !== "ask-the-map:theme") return;
      if (data.theme === "light" || data.theme === "dark") {
        told = true;
        setTheme(data.theme);
      }
    }
    function onOsChange() {
      if (!told) setTheme(media.matches ? "dark" : "light");
    }
    window.addEventListener("message", onMessage);
    media.addEventListener("change", onOsChange);
    window.parent.postMessage({ type: "ask-the-map:ready" }, "*");
    return () => {
      window.removeEventListener("message", onMessage);
      media.removeEventListener("change", onOsChange);
    };
  }, [embed]);

  // A frame is only see-through when its color-scheme matches the host's.
  useEffect(() => {
    if (embed) document.documentElement.style.colorScheme = theme;
  }, [embed, theme]);

  return theme;
}

// This page wears the pipeline diagram's look and uses plain elements with its
// own stylesheet, not src/components/ui. See the note at the top of
// map.module.css for why.
export function AskTheMap({ embed = false }: { embed?: boolean }) {
  const [picked, setPicked] = useState(0);
  const [view, setView] = useState<View>("answer");
  const [step, setStep] = useState(0);
  const theme = useHostTheme(embed);
  const root = useRef<HTMLDivElement>(null);
  // Opened on its own instead of inside a frame, the widget has no host
  // ground to sit on, so it paints the matching one and adds page margins.
  const [alone, setAlone] = useState(false);
  useEffect(() => {
    // Read once on mount: the window only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (embed) setAlone(window.parent === window);
  }, [embed]);

  // Tell the host how tall the widget is, now and after every change.
  useEffect(() => {
    const el = root.current;
    if (!embed || !el) return;
    const report = () =>
      window.parent.postMessage(
        { type: "ask-the-map:height", height: Math.ceil(el.getBoundingClientRect().height) },
        "*",
      );
    const observer = new ResizeObserver(report);
    observer.observe(el);
    report();
    return () => observer.disconnect();
  }, [embed]);

  const question = QUESTIONS[picked];
  const stationId = question.steps[step];
  const station = STATIONS[stationId];
  const words = question.overrides?.[stationId] ?? station;
  const last = step === question.steps.length - 1;
  const lit = new Set<StationId>([...question.steps, ...(question.passes ?? [])]);
  const litEdges = new Set<EdgeId>(question.edges);

  function pick(index: number) {
    setPicked(index);
    setView("answer");
    setStep(0);
  }

  function walk() {
    setStep(0);
    setView("walk");
  }

  return (
    <div
      ref={root}
      className={`${styles.page} ${embed ? styles.embed : ""} ${alone ? styles.alone : ""}`}
      data-theme={embed ? theme : undefined}
    >
      {/* The three typefaces, straight from Google Fonts. Not next/font: the widget runs in a
          locked-down frame with no origin of its own, where the browser refuses font files that this app
          serves itself, and Google's font files are readable from anywhere. */}
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <div className={styles.shell}>
        {/* Framed, the host page brings its own heading and footer. */}
        {!embed && (
          <header>
            <h1 className={styles.title}>Ask the map</h1>
            <p className={styles.lede}>
              Start from a question. The pipeline answers in three sentences, then walks you
              through it or shows you where it sits.
            </p>
          </header>
        )}

        <main className={`${styles.layout} ${view !== "map" ? styles.withList : ""}`}>
          {view !== "map" && (
            <nav aria-label="Questions" className={styles.questions}>
              <h2 className={styles.eyebrow}>What do you want to know?</h2>
              {QUESTIONS.map((q, i) => (
                <button
                  key={q.label}
                  type="button"
                  className={styles.question}
                  aria-pressed={i === picked}
                  onClick={() => pick(i)}
                >
                  {q.label}
                </button>
              ))}
            </nav>
          )}

          {view === "answer" && (
            <section className={styles.panel} aria-label="The short answer">
              <h2 className={styles.eyebrow}>The short answer</h2>
              <p className={styles.answer}>{question.answer}</p>
              <div className={styles.group}>
                <h3 className={styles.eyebrow}>The path it takes</h3>
                <ol className={styles.chips}>
                  {question.steps.map((id, i) => (
                    <li key={id} className={styles.chip}>
                      <span
                        aria-hidden="true"
                        className={styles.dot}
                        style={{ background: STATIONS[id].color }}
                      />
                      {i + 1}. {STATIONS[id].name}
                    </li>
                  ))}
                </ol>
              </div>
              <div className={styles.actions}>
                <button type="button" className={styles.primary} onClick={walk}>
                  Walk me through it
                </button>
                <button type="button" className={styles.secondary} onClick={() => setView("map")}>
                  Show it on the full map
                </button>
              </div>
            </section>
          )}

          {view === "walk" && (
            <section className={styles.panel} aria-label="Walk-through">
              <div className={styles.walkHead}>
                <h2 className={styles.eyebrow}>
                  Stop {step + 1} of {question.steps.length}
                </h2>
                <span className={styles.next}>
                  {last ? "Last stop" : `Next: ${STATIONS[question.steps[step + 1]].name}`}
                </span>
              </div>
              <ol className={styles.stops} aria-label="Stops on this path">
                {question.steps.map((id, i) => (
                  <li key={id}>
                    <button
                      type="button"
                      className={styles.stop}
                      data-state={i < step ? "done" : i === step ? "current" : "todo"}
                      aria-current={i === step ? "step" : undefined}
                      aria-label={`Stop ${i + 1}, ${STATIONS[id].name}`}
                      onClick={() => setStep(i)}
                    >
                      <span style={i === step ? { background: STATIONS[id].color } : undefined} />
                    </button>
                  </li>
                ))}
              </ol>
              <div className={styles.station} aria-live="polite">
                <h3 className={styles.stationName}>
                  <span
                    aria-hidden="true"
                    className={styles.dot}
                    style={{ background: station.color }}
                  />
                  {station.name}
                </h3>
                <p className={styles.role}>{station.role}</p>
                <p className={styles.body}>{words.body}</p>
              </div>
              <div className={styles.hand}>
                <h3 className={styles.eyebrow}>Your hand on it</h3>
                <p>{words.you}</p>
              </div>
              <div className={`${styles.actions} ${styles.spread}`}>
                <button type="button" className={styles.secondary} onClick={() => setView("answer")}>
                  Back to the answer
                </button>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.secondary}
                    disabled={step === 0}
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                  >
                    Back
                  </button>
                  {last ? (
                    <button type="button" className={styles.primary} onClick={() => setView("map")}>
                      See it on the full map
                    </button>
                  ) : (
                    <button type="button" className={styles.primary} onClick={() => setStep((s) => s + 1)}>
                      Next stop
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}

          {view === "map" && (
            <section className={styles.panel} aria-label="The full map">
              <div className={styles.mapHead}>
                <h2 className={styles.mapTitle}>{question.label}</h2>
                <span className={styles.next}>
                  {lit.size} of {Object.keys(STATIONS).length} stations on this path
                </span>
              </div>
              <div
                className={styles.mapScroll}
                tabIndex={0}
                role="group"
                aria-label="The full pipeline map, with this path lit"
              >
                <div className={styles.map} style={{ width: MAP_W, height: MAP_H }}>
                  {(Object.keys(EDGES) as EdgeId[]).flatMap((id) =>
                    EDGES[id].map(([left, top, width, height], i) => (
                      <span
                        key={`${id}-${i}`}
                        aria-hidden="true"
                        className={styles.edge}
                        data-lit={litEdges.has(id)}
                        style={{ left, top, width, height }}
                      />
                    )),
                  )}
                  {(Object.keys(STATIONS) as StationId[]).map((id) => {
                    const s = STATIONS[id];
                    const on = lit.has(id);
                    return (
                      <div
                        key={id}
                        className={styles.node}
                        data-lit={on}
                        style={{
                          left: s.col * COL_PITCH,
                          top: s.row * ROW_PITCH,
                          width: NODE_W,
                          height: NODE_H,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className={styles.dot}
                          style={on ? { background: s.color } : undefined}
                        />
                        {s.name}
                        {on && <span className={styles.srOnly}> (on this path)</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className={styles.actions}>
                <button type="button" className={styles.primary} onClick={walk}>
                  Walk me through it
                </button>
                <button type="button" className={styles.secondary} onClick={() => setView("answer")}>
                  Back to the answer
                </button>
              </div>
            </section>
          )}
        </main>

        {!embed && <p className={styles.footer}>© 2026 Bellwether Designs. All rights reserved.</p>}
      </div>
    </div>
  );
}
