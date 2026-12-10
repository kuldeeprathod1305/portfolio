import { useEffect, useState } from "react";

const INTRO_LINES = ["Kuldeep Rathod", "Python Developer", "ML Engineer", "AI Engineer"];
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>[]{}";

function longestCommonSubsequence(source: string, target: string) {
  const a = source.toUpperCase();
  const b = target.toUpperCase();
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }

  const stable = new Set<number>();
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      stable.add(j - 1);
      i -= 1;
      j -= 1;
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i -= 1;
    } else {
      j -= 1;
    }
  }
  return stable;
}

export default function IntroScreen({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState(0);
  const [display, setDisplay] = useState("");
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      const timer = window.setTimeout(onComplete, 900);
      return () => window.clearTimeout(timer);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const intervals: number[] = [];
    const timers: number[] = [];

    const scrambleTo = (from: string, target: string, duration = 520) => {
      const stable = longestCommonSubsequence(from, target);
      const changed = Array.from({ length: target.length }, (_, index) => index)
        .filter((index) => !stable.has(index) && target[index] !== " ");
      const started = performance.now();

      const interval = window.setInterval(() => {
        const elapsed = performance.now() - started;
        const progress = Math.min(elapsed / duration, 1);
        const resolvedCount = Math.floor(progress * changed.length);

        setDisplay(
          target
            .split("")
            .map((letter, index) => {
              if (letter === " ") return " ";
              if (stable.has(index)) return letter;
              const resolvedIndex = changed.indexOf(index);
              if (resolvedIndex >= 0 && resolvedIndex < resolvedCount) return letter;
              return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
            })
            .join(""),
        );

        if (progress >= 1) {
          window.clearInterval(interval);
          setDisplay(target);
        }
      }, 32);
      intervals.push(interval);
    };

    scrambleTo("////////////////", INTRO_LINES[0], 650);

    const stageHoldTimes = [900, 1850, 2800];
    INTRO_LINES.slice(1).forEach((line, index) => {
      const timer = window.setTimeout(() => {
        setStage(index + 1);
        scrambleTo(INTRO_LINES[index], line, 650);
      }, stageHoldTimes[index]);
      timers.push(timer);
    });

    timers.push(window.setTimeout(() => setExiting(true), 3450));
    timers.push(window.setTimeout(() => {
      document.body.style.overflow = previousOverflow;
      onComplete();
    }, 3900));

    return () => {
      document.body.style.overflow = previousOverflow;
      timers.forEach(window.clearTimeout);
      intervals.forEach(window.clearInterval);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={INTRO_LINES[stage]}
      className={`intro-screen ${exiting ? "intro-screen--exit" : ""}`}
    >
      <div aria-hidden="true" className="intro-counter">
        <span>{String(stage + 1).padStart(2, "0")}</span>
        <span className="intro-counter-line" />
        <span>04</span>
      </div>

      <div className="intro-line-wrap">
        <p className="intro-line intro-line--active intro-line--scramble">{display}</p>
      </div>

      <div className="intro-progress" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
