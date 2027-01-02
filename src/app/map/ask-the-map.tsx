"use client";

import { Fragment, useEffect, useRef, useState, type PointerEvent as SwipeEvent } from "react";

import styles from "./map.module.css";
import {
  COL_PITCH, EDGES, MAP_H, MAP_W, NODE_H, NODE_W, QUESTIONS, ROW_PITCH, STATIONS,
  type EdgeId, type StationId,
} from "./pipeline-data";

type View = "walk" | "map";

/** Width of a station's tooltip on the map, in px. */
const TIP_W = 280;

/** How far a swipe must travel to change stops, in px. A quick flick needs less. */
const SWIPE_PX = 60;
const FLICK_PX = 20;
const FLICK_SPEED = 0.4; // px per ms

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

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d={back ? "M13 8H3M7 4L3 8L7 12" : "M3 8H13M9 4L13 8L9 12"} />
    </svg>
  );
}

// This page wears the pipeline diagram's look and uses plain elements with its
// own stylesheet, not src/components/ui. See the note at the top of
// map.module.css for why.
export function AskTheMap({ embed = false }: { embed?: boolean }) {
  const [picked, setPicked] = useState(0);
  const [view, setView] = useState<View>("walk");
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

  // The station whose description is showing on the map, and where it sits.
  const [tip, setTip] = useState<{ id: StationId; left: number } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tipOpen = tip !== null;
  useEffect(() => {
    if (!tipOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTip(null);
    };
    // A tap anywhere else closes it: some phones never focus a tapped button, so blur is not enough.
    const onPress = (event: PointerEvent) => {
      if (!(event.target as Element).closest("[data-station]")) setTip(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [tipOpen]);

  // Center the tooltip on its station, then keep it inside the part of the map
  // that is scrolled into view, since the scroll area clips what hangs outside.
  function showTip(id: StationId) {
    const box = scroller.current;
    const from = box?.scrollLeft ?? 0;
    const to = Math.min(MAP_W, from + (box ? box.clientWidth - 8 : MAP_W));
    const centered = STATIONS[id].col * COL_PITCH + (NODE_W - TIP_W) / 2;
    setTip({ id, left: Math.max(from, Math.min(centered, to - TIP_W)) });
  }

  const question = QUESTIONS[picked];
  const stationId = question.steps[step];
  const station = STATIONS[stationId];
  const words = { ...station, ...question.overrides?.[stationId] };
  const last = step === question.steps.length - 1;
  const lit = new Set<StationId>([...question.steps, ...(question.passes ?? [])]);
  const litEdges = new Set<EdgeId>(question.edges);

  // Swiping the stop sideways on a touch screen. The card follows the finger,
  // so it is moved directly instead of through a render per pixel. A mouse is
  // left alone, so the text can still be selected.
  const card = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ pointer: number; x: number; at: number } | null>(null);
  const leaving = useRef<Animation | null>(null);
  const walkPanel = useRef<HTMLElement>(null);

  // The pull gets heavy where there is no stop on that side.
  function pulled(dx: number) {
    return (dx > 0 && step === 0) || (dx < 0 && last) ? dx / 4 : dx;
  }

  function startSwipe(e: SwipeEvent) {
    if (e.pointerType === "mouse" || !e.isPrimary || leaving.current) return;
    if ((e.target as Element).closest("button")) return;
    card.current?.getAnimations().forEach((a) => a.cancel());
    swipe.current = { pointer: e.pointerId, x: e.clientX, at: e.timeStamp };
  }

  function moveSwipe(e: SwipeEvent) {
    if (swipe.current?.pointer !== e.pointerId || !card.current) return;
    card.current.style.transform = `translateX(${pulled(e.clientX - swipe.current.x)}px)`;
  }

  // `done` is false when the browser takes the touch over, such as to scroll the page.
  function endSwipe(e: SwipeEvent, done: boolean) {
    const from = swipe.current;
    const el = card.current;
    if (from?.pointer !== e.pointerId || !el) return;
    swipe.current = null;
    const dx = e.clientX - from.x;
    const speed = Math.abs(dx) / Math.max(1, e.timeStamp - from.at);
    const far = Math.abs(dx) > SWIPE_PX || (Math.abs(dx) > FLICK_PX && speed > FLICK_SPEED);
    const next = step + (dx < 0 ? 1 : -1);
    const held = el.style.transform || "none";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.style.transform = "";

    if (!done || !far || next < 0 || next >= question.steps.length) {
      if (!still) el.animate([{ transform: held }, { transform: "none" }], { duration: 200, easing: "ease-out" });
      return;
    }
    if (still) {
      setStep(next);
      return;
    }
    const side = dx < 0 ? -1 : 1;
    const out = el.animate(
      [{ transform: held }, { transform: `translateX(${side * 50}%)`, opacity: 0 }],
      { duration: 120, easing: "ease-in", fill: "forwards" },
    );
    leaving.current = out;
    out.onfinish = () => {
      leaving.current = null;
      out.cancel();
      setStep(next);
      el.animate(
        [{ transform: `translateX(${side * -25}%)`, opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 200, easing: "ease-out" },
      );
    };
  }

  function pick(index: number) {
    // A new question wins over a swipe that is still finishing.
    leaving.current?.cancel();
    leaving.current = null;
    setPicked(index);
    setView("walk");
    setStep(0);
    // On a narrow screen the walk-through sits under the questions, out of sight, so go to it.
    if (window.matchMedia("(max-width: 999px)").matches) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      walkPanel.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    }
  }

  // From the map, return to the stop the visitor left. A finished walk starts over.
  function walk() {
    if (last) setStep(0);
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
              Start from a question. The pipeline walks you through it one stop at a time, and shows
              you where the path sits on the full map.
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

          {view === "walk" && (
            <section ref={walkPanel} className={styles.panel} aria-label="Walk-through">
              <div className={styles.walkHead}>
                <h2 className={styles.eyebrow}>
                  Stop {step + 1} of {question.steps.length}
                </h2>
                {/* Kept focusable at either end, so a keyboard never loses its place. */}
                <div className={styles.arrows}>
                  <button
                    type="button"
                    className={styles.arrow}
                    aria-disabled={step === 0}
                    aria-label={step === 0 ? "Back" : `Back: ${STATIONS[question.steps[step - 1]].name}`}
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                  >
                    <Arrow back />
                  </button>
                  <button
                    type="button"
                    className={styles.arrow}
                    aria-disabled={last}
                    aria-label={last ? "Next" : `Next: ${STATIONS[question.steps[step + 1]].name}`}
                    onClick={() => setStep((s) => Math.min(question.steps.length - 1, s + 1))}
                  >
                    <Arrow />
                  </button>
                </div>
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
              <div
                className={styles.swipe}
                onPointerDown={startSwipe}
                onPointerMove={moveSwipe}
                onPointerUp={(e) => endSwipe(e, true)}
                onPointerCancel={(e) => endSwipe(e, false)}
              >
                <div className={styles.clip}>
                  <div ref={card} className={styles.card}>
                    <div className={styles.station} aria-live="polite">
                      <h3 className={styles.stationName}>
                        <span
                          aria-hidden="true"
                          className={styles.dot}
                          style={{ background: station.color }}
                        />
                        {station.name}
                      </h3>
                      <p className={styles.role}>{words.role}</p>
                      <p className={styles.body}>{words.body}</p>
                    </div>
                    <div className={styles.hand}>
                      <h3 className={styles.eyebrow}>Your hand on it</h3>
                      <p>{words.you}</p>
                    </div>
                  </div>
                </div>
                <div className={styles.actions}>
                  <button type="button" className={styles.path} onClick={() => setView("map")}>
                    Show the path
                  </button>
                </div>
                {/* Shown on touch screens only. It keeps its space on the last stop, so nothing jumps. */}
                <p aria-hidden="true" className={styles.hint} data-last={last}>
                  Swipe to next step
                </p>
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
                ref={scroller}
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
                      <Fragment key={id}>
                        <button
                          type="button"
                          className={styles.node}
                          data-station={id}
                          data-lit={on}
                          aria-describedby={`about-${id}`}
                          style={{
                            left: s.col * COL_PITCH,
                            top: s.row * ROW_PITCH,
                            width: NODE_W,
                            height: NODE_H,
                          }}
                          onPointerEnter={(e) => e.pointerType === "mouse" && showTip(id)}
                          onPointerLeave={(e) => e.pointerType === "mouse" && setTip(null)}
                          onFocus={() => showTip(id)}
                          onBlur={() => setTip(null)}
                          onClick={() => showTip(id)}
                        >
                          <span
                            aria-hidden="true"
                            className={styles.dot}
                            style={on ? { background: s.color } : undefined}
                          />
                          {s.name}
                          {on && <span className={styles.srOnly}> (on this path)</span>}
                        </button>
                        <span id={`about-${id}`} hidden>
                          {s.tip}
                        </span>
                      </Fragment>
                    );
                  })}
                  {/* Below the station in the top rows, above it in the bottom two, so it never leaves
                      the map. Screen readers get the same words from the station itself. */}
                  {tip && (
                    <div
                      aria-hidden="true"
                      className={styles.tip}
                      style={{
                        left: tip.left,
                        width: TIP_W,
                        ...(STATIONS[tip.id].row < 3
                          ? { top: STATIONS[tip.id].row * ROW_PITCH + NODE_H + 8 }
                          : { bottom: MAP_H - STATIONS[tip.id].row * ROW_PITCH + 8 }),
                      }}
                    >
                      {STATIONS[tip.id].tip}
                    </div>
                  )}
                </div>
              </div>
              <div className={styles.actions}>
                <button type="button" className={styles.primary} onClick={walk}>
                  Walk me through it
                </button>
              </div>
            </section>
          )}
        </main>

        {!embed && <p className={styles.footer}>© 2026 Bernardo Designs. All rights reserved.</p>}
      </div>
    </div>
  );
}
