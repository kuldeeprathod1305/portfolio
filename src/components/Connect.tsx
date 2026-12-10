import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, Mail, Send, User } from "lucide-react";
import { CONNECT, IDENTITY } from "../data/profile";
import { GithubIcon, Reveal, SectionLabel, cx, useIstTime } from "./ui";
import ResumeButton from "./ResumeButton";

type FieldErrors = { name?: string; note?: string };
type TimerKey = "copied" | "copyFailed";

export default function Connect() {
  const time = useIstTime();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [emailDraftOpened, setEmailDraftOpened] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const noteRef = useRef<HTMLTextAreaElement | null>(null);
  const timers = useRef<Record<TimerKey, number | undefined>>({ copied: undefined, copyFailed: undefined });

  const schedule = (key: TimerKey, fn: () => void, ms: number) => {
    window.clearTimeout(timers.current[key]);
    timers.current[key] = window.setTimeout(fn, ms);
  };

  useEffect(() => {
    const t = timers.current;
    return () => {
      window.clearTimeout(t.copied);
      window.clearTimeout(t.copyFailed);
    };
  }, []);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    const next: FieldErrors = {};
    if (cleanName.length < 2) next.name = "Add your name (at least 2 characters).";
    if (cleanMessage.length < 4) next.note = "Write a slightly longer note (at least 4 characters).";
    setErrors(next);
    if (next.name) {
      nameRef.current?.focus();
      return;
    }
    if (next.note) {
      noteRef.current?.focus();
      return;
    }

    if (!IDENTITY.email) {
      setErrors({ note: "Email is unavailable. Please use GitHub to reach Kuldeep." });
      return;
    }

    const body = [`Name: ${cleanName.slice(0, 40)}`];
    if (role.trim()) body.push(`Context: ${role.trim().slice(0, 40)}`);
    body.push("", cleanMessage.slice(0, 320));
    const subject = `Portfolio message from ${cleanName.slice(0, 40)}`;
    window.location.href = `mailto:${IDENTITY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.join("\n"))}`;
    setEmailDraftOpened(true);
  };

  const copyEmail = async () => {
    if (!IDENTITY.email) return;
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      setCopied(true);
      setCopyFailed(false);
      schedule("copied", () => setCopied(false), 2000);
    } catch {
      setCopyFailed(true);
      schedule("copyFailed", () => setCopyFailed(false), 3000);
    }
  };

  return (
    <section id="connect" className="relative overflow-hidden border-t border-line py-20 sm:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="grid-lines absolute inset-0 opacity-30" />
        <div className="absolute -bottom-40 left-1/4 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(255,61,0,0.18),transparent_65%)] blur-3xl" />
      </div>

      <div className="wrap relative">
        <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
          {/* contact */}
          <div>
            <Reveal>
              <SectionLabel index="04" label="Connect" />
            </Reveal>
            <Reveal delay={60}>
              <h2 className="font-display text-[clamp(2.9rem,7vw,5.6rem)]">
                {CONNECT.headline}
                <span className="text-flame">.</span>
              </h2>
            </Reveal>
            <Reveal delay={110}>
              <p className="mt-4 max-w-md text-[0.92rem] leading-relaxed text-paper-dim">{CONNECT.lede}</p>
            </Reveal>
            <Reveal delay={150}>
              <p className="mt-4 font-editorial text-[1.35rem] leading-snug text-paper">
                Tell me the problem. I&apos;ll show up curious.
              </p>
            </Reveal>

            <Reveal delay={200} className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href={IDENTITY.github}
                target="_blank"
                rel="noreferrer noopener"
                className="group inline-flex items-center gap-5 rounded-full bg-paper px-5 py-3.5 text-[0.66rem] uppercase tracking-[0.14em] text-ink transition-colors hover:bg-flame hover:text-ink"
              >
                <span className="flex items-center gap-2">
                  <GithubIcon className="h-3.5 w-3.5" /> View GitHub profile
                </span>
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <ResumeButton variant="outline" label="Download résumé" className="!px-5 !py-3.5 !text-[0.52rem]" />
            </Reveal>

            <Reveal delay={240} className="mt-6 overflow-hidden rounded-2xl border border-line bg-ink-soft">
              <a
                href={IDENTITY.github}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex items-center gap-4 border-b border-line px-4 py-3.5 transition-colors hover:bg-paper/[0.04]"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-ink text-paper">
                  <GithubIcon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="mono block text-[0.4rem] text-paper-mute">Best route</span>
                  <span className="mt-1 block truncate text-[0.82rem] text-paper">{IDENTITY.handle}</span>
                </span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-paper-mute transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-flame" />
              </a>

              <div className="flex items-center gap-4 border-b border-line px-4 py-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-ink text-paper-mute">
                  <User aria-hidden="true" className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="mono text-[0.4rem] text-paper-mute">Email</p>
                  {IDENTITY.email ? (
                    <a
                      href={`mailto:${IDENTITY.email}`}
                      className="mt-1 block truncate text-[0.82rem] text-paper underline decoration-flame/60 underline-offset-4 transition-colors hover:text-flame"
                    >
                      {IDENTITY.email}
                    </a>
                  ) : (
                    <p className="mt-1 truncate text-[0.82rem] text-paper">Available on request</p>
                  )}
                </div>
                {IDENTITY.email ? (
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="mono inline-flex shrink-0 items-center gap-1.5 rounded-full border border-paper/15 px-2.5 py-1.5 text-[0.38rem] text-paper-mute transition-colors hover:border-flame hover:text-flame"
                  >
                    {copied ? <Check aria-hidden="true" className="h-2.5 w-2.5 text-tick" /> : <Copy aria-hidden="true" className="h-2.5 w-2.5" />}
                    {copied ? "Copied" : copyFailed ? "Select to copy" : "Copy email"}
                  </button>
                ) : (
                  <a
                    href={IDENTITY.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mono inline-flex shrink-0 items-center gap-1 text-[0.38rem] text-paper-mute transition-colors hover:text-flame"
                  >
                    Request
                    <ArrowUpRight aria-hidden="true" className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-2 divide-x divide-line">
                <div className="px-4 py-3.5">
                  <p className="mono text-[0.4rem] text-paper-mute">Local time</p>
                  <p className="mt-1 font-display text-2xl leading-none tabular-nums text-paper" aria-live="off">
                    {time}
                  </p>
                  <p className="mono mt-1 text-[0.38rem] text-paper/50">IST · Gujarat</p>
                </div>
                <div className="px-4 py-3.5">
                  <p className="mono text-[0.4rem] text-paper-mute">Looking for</p>
                  <p className="mt-1 text-[0.76rem] leading-snug text-paper">Internships · junior Python / backend</p>
                  <p className="mono mt-1 flex items-center gap-1.5 text-[0.38rem] text-tick">
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-tick" /> available
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={280}>
              <p className="mono mt-3 flex items-center gap-2 text-[0.42rem] text-paper/55">
                <Check aria-hidden="true" className="h-3 w-3 text-tick" /> Open to internships, junior roles, open-source and feedback.
              </p>
            </Reveal>
          </div>

          {/* Email draft form */}
          <Reveal delay={120}>
            <div className="overflow-hidden rounded-2xl border border-line bg-ink-soft">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
                <h3 className="mono flex items-center gap-2 text-[0.5rem] text-paper">
                  <Mail aria-hidden="true" className="h-3.5 w-3.5 text-flame" /> {CONNECT.guestbookTitle}
                </h3>
                <span className="mono rounded-full border border-paper/15 px-2.5 py-1 text-[0.4rem] text-paper-mute">Opens your email app</span>
              </div>

              <form onSubmit={submit} noValidate className="border-b border-line p-4 sm:p-5">
                <p className="text-[0.8rem] leading-relaxed text-paper-dim">{CONNECT.guestbookNote}</p>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <div>
                    <label htmlFor="gb-name" className="mono mb-1.5 block text-[0.4rem] text-paper-mute">
                      Name <span aria-hidden="true" className="text-flame">*</span>
                    </label>
                    <input
                      id="gb-name"
                      ref={nameRef}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      maxLength={40}
                      autoComplete="name"
                      required
                      aria-required="true"
                      aria-invalid={errors.name ? "true" : undefined}
                      aria-describedby={errors.name ? "gb-name-error" : undefined}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-[0.82rem] text-paper outline-none transition-colors placeholder:text-paper/50 focus:border-flame/60"
                    />
                    {errors.name && (
                      <p id="gb-name-error" role="alert" className="mono mt-1.5 text-[0.4rem] text-flame">
                        {errors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="gb-role" className="mono mb-1.5 block text-[0.4rem] text-paper-mute">
                      Context (optional)
                    </label>
                    <input
                      id="gb-role"
                      value={role}
                      onChange={(event) => setRole(event.target.value)}
                      maxLength={40}
                      autoComplete="off"
                      placeholder="Recruiter, friend, fellow dev…"
                      className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-[0.82rem] text-paper outline-none transition-colors placeholder:text-paper/50 focus:border-flame/60"
                    />
                  </div>
                </div>

                <div className="mt-2">
                  <label htmlFor="gb-note" className="mono mb-1.5 block text-[0.4rem] text-paper-mute">
                    Note <span aria-hidden="true" className="text-flame">*</span>
                  </label>
                  <textarea
                    id="gb-note"
                    ref={noteRef}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    maxLength={320}
                    rows={3}
                    required
                    aria-required="true"
                    aria-invalid={errors.note ? "true" : undefined}
                    aria-describedby={cx("gb-count", errors.note && "gb-note-error")}
                    placeholder="What did you think of the portfolio? Any feedback?"
                    className="w-full resize-y rounded-lg border border-line bg-ink px-3 py-2.5 text-[0.82rem] leading-relaxed text-paper outline-none transition-colors placeholder:text-paper/50 focus:border-flame/60"
                  />
                  {errors.note && (
                    <p id="gb-note-error" role="alert" className="mono mt-1.5 text-[0.4rem] text-flame">
                      {errors.note}
                    </p>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span id="gb-count" className="mono text-[0.38rem] text-paper/50">
                      {message.length} / 320
                    </span>
                    <span role="status" aria-live="polite" className="text-[0.72rem] leading-snug text-paper-mute">
                      {emailDraftOpened ? "Review the draft and press Send in your email app." : "Nothing is sent or stored by this site."}
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="group inline-flex items-center gap-3 rounded-full bg-flame px-4 py-2.5 mono text-[0.46rem] text-ink transition-colors hover:bg-paper"
                  >
                    <Send aria-hidden="true" className="h-3.5 w-3.5" /> Open email draft
                  </button>
                </div>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
