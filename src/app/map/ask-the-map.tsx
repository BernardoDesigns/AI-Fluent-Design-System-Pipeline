"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Hand, Map as MapIcon, Moon, Route, Sun } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

import {
  COL_PITCH, EDGES, MAP_H, MAP_W, NODE_H, NODE_W, QUESTIONS, ROW_PITCH, STATIONS,
  type EdgeId, type StationId,
} from "./pipeline-data";

type View = "answer" | "walk" | "map";

export function AskTheMap() {
  // The pipeline diagram is a dark board, so the page opens dark.
  const [dark, setDark] = useState(true);
  const [picked, setPicked] = useState(0);
  const [view, setView] = useState<View>("answer");
  const [step, setStep] = useState(0);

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

  return (
    <div className={cn(dark && "dark")}>
      <div className="min-h-screen bg-background text-foreground">
        <header className="border-b">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-8">
            <div>
              <h1 className="font-sans text-2xl font-bold tracking-tight">Ask the map</h1>
              <p className="mt-1 font-serif text-sm text-muted-foreground">
                Start from a question. The pipeline answers in three sentences, then walks you
                through it or shows you where it sits.
              </p>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
          </div>
        </header>

        <main
          className={cn(
            "mx-auto grid max-w-6xl gap-8 px-6 py-10",
            view !== "map" && "xl:grid-cols-[22rem_1fr]",
          )}
        >
          {view !== "map" && (
            <nav aria-label="Questions" className="flex flex-col gap-2">
              <h2 className="mb-2 font-sans text-sm font-semibold text-muted-foreground">
                What do you want to know?
              </h2>
              {QUESTIONS.map((q, i) => (
                <Button
                  key={q.label}
                  variant={i === picked ? "default" : "outline"}
                  size="lg"
                  aria-pressed={i === picked}
                  onClick={() => pick(i)}
                  className="h-auto min-h-12 justify-start py-3 text-left whitespace-normal"
                >
                  {q.label}
                </Button>
              ))}
            </nav>
          )}

          {view === "answer" && (
            <Card>
              <CardHeader>
                <CardDescription>The short answer</CardDescription>
                <CardTitle className="font-sans text-lg">{question.label}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <p className="font-serif text-lg leading-8">{question.answer}</p>
                <div className="flex flex-col gap-3">
                  <h3 className="font-sans text-sm font-semibold text-muted-foreground">
                    The path it takes
                  </h3>
                  <ol className="flex flex-wrap gap-2">
                    {question.steps.map((id, i) => (
                      <li key={id}>
                        <Badge variant="outline">
                          {i + 1}. {STATIONS[id].name}
                        </Badge>
                      </li>
                    ))}
                  </ol>
                </div>
              </CardContent>
              <CardFooter className="flex-wrap gap-2 pb-6">
                <Button size="lg" onClick={() => { setStep(0); setView("walk"); }}>
                  <Route /> Walk me through it
                </Button>
                <Button size="lg" variant="outline" onClick={() => setView("map")}>
                  <MapIcon /> Show it on the full map
                </Button>
              </CardFooter>
            </Card>
          )}

          {view === "walk" && (
            <Card>
              <CardHeader>
                <CardDescription>
                  Stop {step + 1} of {question.steps.length}
                  {last ? ". Last stop" : `. Next: ${STATIONS[question.steps[step + 1]].name}`}
                </CardDescription>
                <CardTitle className="font-sans text-2xl">{station.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <ol className="flex flex-wrap gap-2" aria-label="Stops on this path">
                  {question.steps.map((id, i) => (
                    <li key={id}>
                      <Button
                        size="icon-lg"
                        variant={i === step ? "default" : i < step ? "secondary" : "outline"}
                        aria-current={i === step ? "step" : undefined}
                        aria-label={`Stop ${i + 1}, ${STATIONS[id].name}`}
                        onClick={() => setStep(i)}
                      >
                        {i + 1}
                      </Button>
                    </li>
                  ))}
                </ol>
                <div aria-live="polite" className="flex flex-col gap-2">
                  <p className="text-sm text-muted-foreground">{station.role}</p>
                  <p className="font-serif text-lg leading-8">{words.body}</p>
                </div>
                <Alert>
                  <Hand />
                  <AlertTitle>Your hand on it</AlertTitle>
                  <AlertDescription className="font-serif">{words.you}</AlertDescription>
                </Alert>
              </CardContent>
              <CardFooter className="flex-wrap justify-between gap-2 pb-6">
                <Button size="lg" variant="ghost" onClick={() => setView("answer")}>
                  Back to the answer
                </Button>
                <div className="flex gap-2">
                  <Button
                    size="lg"
                    variant="outline"
                    disabled={step === 0}
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                  >
                    <ArrowLeft /> Back
                  </Button>
                  {last ? (
                    <Button size="lg" onClick={() => setView("map")}>
                      <MapIcon /> See it on the full map
                    </Button>
                  ) : (
                    <Button size="lg" onClick={() => setStep((s) => s + 1)}>
                      Next stop <ArrowRight />
                    </Button>
                  )}
                </div>
              </CardFooter>
            </Card>
          )}

          {view === "map" && (
            <Card>
              <CardHeader>
                <CardDescription>
                  {lit.size} of {Object.keys(STATIONS).length} stations on this path
                </CardDescription>
                <CardTitle className="font-sans text-lg">{question.label}</CardTitle>
              </CardHeader>
              <CardContent>
                {/* The map keeps its real size and scrolls sideways on a narrow
                    screen: shrinking it would make the station names unreadable. */}
                <div
                  className="overflow-x-auto py-1"
                  tabIndex={0}
                  role="group"
                  aria-label="The full pipeline map, with this path lit"
                >
                  <div className="relative" style={{ width: MAP_W, height: MAP_H }}>
                    {(Object.keys(EDGES) as EdgeId[]).flatMap((id) =>
                      EDGES[id].map(([left, top, width, height], i) => (
                        <span
                          key={`${id}-${i}`}
                          aria-hidden="true"
                          className={cn("absolute", litEdges.has(id) ? "bg-foreground" : "bg-border")}
                          style={{ left, top, width, height }}
                        />
                      )),
                    )}
                    {(Object.keys(STATIONS) as StationId[]).map((id) => {
                      const s = STATIONS[id];
                      const on = lit.has(id);
                      return (
                        <Card
                          key={id}
                          size="sm"
                          selected={on}
                          className={cn(
                            "absolute justify-center px-3 py-0 text-xs font-medium",
                            !on && "text-muted-foreground",
                          )}
                          style={{
                            left: s.col * COL_PITCH,
                            top: s.row * ROW_PITCH,
                            width: NODE_W,
                            height: NODE_H,
                          }}
                        >
                          {s.name}
                          {on && <span className="sr-only"> (on this path)</span>}
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex-wrap gap-2 pb-6">
                <Button size="lg" onClick={() => { setStep(0); setView("walk"); }}>
                  <Route /> Walk me through it
                </Button>
                <Button size="lg" variant="outline" onClick={() => setView("answer")}>
                  Back to the answer
                </Button>
              </CardFooter>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
