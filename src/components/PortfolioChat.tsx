import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Bot, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { ABOUT, EDUCATION, IDENTITY, SKILL_GROUPS } from "../data/profile";
import { OTHER_REPOS, PROJECTS } from "../data/projects";

type Message = { role: "user" | "assistant"; content: string };
type PortfolioChatProps = { open: boolean; onOpenChange: (open: boolean) => void };

const STARTER_QUESTIONS = ["Tell me about Kuldeep", "What projects has he built?", "What is he learning?"];
const API_URL = import.meta.env.VITE_CHAT_API_URL?.trim();

function portfolioContext() {
  return JSON.stringify({
    identity: IDENTITY,
    about: ABOUT,
    education: EDUCATION,
    skills: SKILL_GROUPS,
    projects: PROJECTS,
    otherProjects: OTHER_REPOS,
  });
}

function localAnswer(question: string) {
  const query = question.toLowerCase();
  const project = PROJECTS.find((item) => query.includes(item.name.toLowerCase()));

  if (project) {
    return `${project.name} is a ${project.domain.toLowerCase()} project (${project.status}). ${project.summary} The listed technologies are ${project.tech.join(", ")}. You can explore its repository here: ${project.href}`;
  }

  if (/all project|projects|portfolio work|built/.test(query)) {
    const listed = PROJECTS.map((item) => `• ${item.name} (${item.status}): ${item.summary}`).join("\n\n");
    const other = OTHER_REPOS.map((item) => `${item.name}: ${item.note}`).join("\n");
    return `Kuldeep's portfolio currently lists ${PROJECTS.length} projects:\n\n${listed}\n\nAlso listed: ${other}`;
  }

  if (/skill|tech stack|technolog|language|tools/.test(query)) {
    return SKILL_GROUPS.map((group) => `${group.title}: ${group.items.join(", ")}`).join("\n");
  }

  if (/education|college|degree|university|cgpa|study|studying/.test(query)) {
    return `${EDUCATION.degree} in ${EDUCATION.field} at ${EDUCATION.college}, affiliated with Gujarat Technological University. The program runs ${EDUCATION.duration}; the listed CGPA is ${EDUCATION.cgpa}.`;
  }

  if (/contact|email|github|linkedin|reach/.test(query)) {
    return `You can reach Kuldeep at ${IDENTITY.email} or find his projects on GitHub: ${IDENTITY.github}.`;
  }

  if (/resume|résumé|experience|work history|certification/.test(query)) {
    return `The résumé is available as [resume.pdf](${IDENTITY.resumeUrl}). The portfolio lists these learning records: IBM AI Agents, GenAI Data Analytics Job Simulation, and AWS Solutions Architecture Job Simulation. I don't have enough information in the portfolio notes to confirm additional employment experience.`;
  }

  if (/who|about|introduc|kuldeep|background|location|from/.test(query)) {
    return `${ABOUT.join(" ")} He is based in ${IDENTITY.location} and is ${IDENTITY.availability.toLowerCase()}.`;
  }

  return "I don't have enough information in the portfolio notes to answer that. Try asking about Kuldeep's projects, skills, education, or contact details.";
}

function formatMessage(content: string) {
  return content.split(/\n{2,}/).map((paragraph, index) => (
    <p key={`${index}-${paragraph.slice(0, 20)}`} className="whitespace-pre-line">
      {paragraph.split(/(https?:\/\/[^\s]+|\[resume\.pdf\]\([^\)]+\))/g).map((part, partIndex) => {
        const resumeLink = part.match(/^\[resume\.pdf\]\((.+)\)$/);
        const href = resumeLink?.[1] ?? (part.startsWith("http") ? part : undefined);
        if (!href) return part;
        return (
          <a
            key={`${partIndex}-${part}`}
            href={href}
            target={resumeLink ? undefined : "_blank"}
            rel={resumeLink ? undefined : "noreferrer noopener"}
            className="font-medium text-[#b84a28] underline decoration-[#b84a28]/40 underline-offset-2 hover:decoration-[#b84a28]"
          >
            {resumeLink ? "resume.pdf" : part}
          </a>
        );
      })}
    </p>
  ));
}

export default function PortfolioChat({ open, onOpenChange }: PortfolioChatProps) {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiConnected, setAiConnected] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    inputRef.current?.focus();
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
        previousFocusRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (event?: FormEvent<HTMLFormElement>, suggestedQuestion?: string) => {
    event?.preventDefault();
    const question = (suggestedQuestion ?? draft).trim();
    if (!question || loading) return;

    const previousMessages = messages;
    setMessages((current) => [...current, { role: "user", content: question }]);
    setDraft("");
    setLoading(true);

    let answer: string;
    if (API_URL) {
      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            history: previousMessages.slice(-8),
            portfolio_context: portfolioContext(),
          }),
        });
        if (!response.ok) throw new Error(`Chat API returned ${response.status}`);
        const result = (await response.json()) as { answer?: unknown };
        if (typeof result.answer !== "string") throw new Error("Chat API returned no answer");
        answer = result.answer;
        setAiConnected(true);
      } catch {
        setAiConnected(false);
        answer = `${localAnswer(question)}\n\nAI is unavailable right now, so this answer uses the portfolio notes.`;
      }
    } else {
      answer = localAnswer(question);
    }

    setMessages((current) => [...current, { role: "assistant", content: answer }]);
    setLoading(false);
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby="kuldeep-chat-title"
          className="fixed inset-x-3 bottom-24 z-[90] flex h-[min(680px,calc(100dvh-120px))] flex-col overflow-hidden rounded-[18px] border border-[#d8d1c6] bg-[#f7f5f0] text-[#292823] shadow-[0_24px_90px_rgba(0,0,0,0.42)] sm:inset-x-auto sm:right-6 sm:h-[min(650px,calc(100dvh-140px))] sm:w-[410px]"
        >
          <header className="flex shrink-0 items-center justify-between border-b border-[#e2ded6] bg-[#fbfaf7] px-4 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#292823] text-[#f7f5f0]">
                <Bot aria-hidden="true" className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <h2 id="kuldeep-chat-title" className="truncate text-[0.88rem] font-semibold">Kuldeep&apos;s AI</h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[0.65rem] text-[#77746e]">
                  <span className={`h-1.5 w-1.5 rounded-full ${aiConnected ? "bg-emerald-600" : "bg-[#b84a28]"}`} />
                  {API_URL ? (aiConnected ? "AI connected" : "AI service not verified") : "Portfolio notes only"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  aria-label="Start a new chat"
                  title="New chat"
                  className="grid h-9 w-9 place-items-center rounded-lg text-[#77746e] transition-colors hover:bg-[#efede7] hover:text-[#292823]"
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  previousFocusRef.current?.focus({ preventScroll: true });
                }}
                aria-label="Close chat"
                className="grid h-9 w-9 place-items-center rounded-lg text-[#77746e] transition-colors hover:bg-[#efede7] hover:text-[#292823]"
              >
                <X aria-hidden="true" className="h-[18px] w-[18px]" />
              </button>
            </div>
          </header>

          <div ref={messagesRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5" aria-live="polite">
            {messages.length === 0 ? (
              <div className="flex min-h-full flex-col justify-center">
                <span className="mb-4 grid h-10 w-10 place-items-center rounded-[12px] border border-[#e2ded6] bg-[#fbfaf7] text-[#b84a28]">
                  <Sparkles aria-hidden="true" className="h-[18px] w-[18px]" />
                </span>
                <p className="text-[1.25rem] font-semibold tracking-normal">Ask me about Kuldeep.</p>
                <p className="mt-2 max-w-[290px] text-[0.82rem] leading-relaxed text-[#77746e]">
                  I can share details about his background, skills, projects, and résumé.
                </p>
                <div className="mt-6 grid gap-2">
                  {STARTER_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void sendMessage(undefined, question)}
                      className="flex items-center justify-between gap-3 rounded-[10px] border border-[#e2ded6] bg-[#fbfaf7] px-3.5 py-3 text-left text-[0.76rem] text-[#4c4a44] transition-colors hover:border-[#c5bdb1] hover:bg-white"
                    >
                      {question}<span aria-hidden="true" className="text-[#b84a28]">↗</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((message, index) => (
                  <div key={`${index}-${message.role}`} className={message.role === "user" ? "flex justify-end" : "flex gap-2.5"}>
                    {message.role === "assistant" && (
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#292823] text-[#f7f5f0]">
                        <Bot aria-hidden="true" className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <div className={message.role === "user"
                      ? "max-w-[84%] rounded-[14px] rounded-br-[5px] bg-[#eae7df] px-3.5 py-2.5 text-[0.82rem] leading-relaxed"
                      : "min-w-0 max-w-[calc(100%-40px)] space-y-3 pt-1 text-[0.82rem] leading-[1.65] text-[#393832]"}>
                      {message.role === "assistant" ? formatMessage(message.content) : message.content}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-2.5 text-[0.75rem] text-[#77746e]">
                    <span className="grid h-7 w-7 place-items-center rounded-[8px] bg-[#292823] text-[#f7f5f0]"><Bot className="h-3.5 w-3.5" /></span>
                    Thinking...
                  </div>
                )}
              </div>
            )}
          </div>

          <form onSubmit={(event) => void sendMessage(event)} className="shrink-0 border-t border-[#e2ded6] bg-[#fbfaf7] p-3.5">
            <div className="rounded-[13px] border border-[#d8d1c6] bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus-within:border-[#a69d90]">
              <textarea
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onInputKeyDown}
                rows={2}
                maxLength={1000}
                aria-label="Ask Kuldeep's AI a question"
                placeholder="Ask a question..."
                className="max-h-28 min-h-12 w-full resize-none bg-transparent py-1 text-[0.8rem] leading-relaxed text-[#292823] outline-none placeholder:text-[#aaa69e]"
              />
              <div className="flex items-center justify-between">
                <span className="text-[0.62rem] text-[#a19d95]">Enter to send · Shift + Enter for a new line</span>
                <button
                  type="submit"
                  disabled={!draft.trim() || loading}
                  aria-label="Send message"
                  className="grid h-8 w-8 place-items-center rounded-[9px] bg-[#292823] text-white transition-colors hover:bg-[#b84a28] disabled:cursor-not-allowed disabled:bg-[#d8d5ce]"
                >
                  <Send aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="mt-2 text-center text-[0.61rem] text-[#96928b]">
              {API_URL ? "Answers use portfolio notes and résumé when AI is connected." : "Local answers use portfolio notes only."}
            </p>
          </form>
        </section>
      )}
      <button
        type="button"
        onClick={() => {
          if (open) {
            onOpenChange(false);
            previousFocusRef.current?.focus({ preventScroll: true });
          } else {
            onOpenChange(true);
          }
        }}
        aria-label={open ? "Close Kuldeep's AI chat" : "Chat with Kuldeep's AI"}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-[90] inline-flex h-14 items-center gap-2.5 rounded-full border border-[#f7f5f0]/15 bg-[#292823] px-4 text-[#f7f5f0] shadow-[0_10px_35px_rgba(0,0,0,0.35)] transition-transform hover:-translate-y-0.5 hover:bg-[#3b3932] focus-visible:outline-offset-4 sm:bottom-6 sm:right-6"
      >
        {open ? <X aria-hidden="true" className="h-[18px] w-[18px]" /> : <Bot aria-hidden="true" className="h-[18px] w-[18px] text-[#e78b68]" />}
        <span className="text-[0.78rem] font-medium">Kuldeep&apos;s AI</span>
      </button>
    </>
  );
}