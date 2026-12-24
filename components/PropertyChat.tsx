"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  ArrowUpRight,
  House,
  KeyRound,
  MapPin,
  MessageCircleMore,
  Phone,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { agencyConfig, directions, telephone } from "@/lib/agency-config";
import { matchesBrief, type Brief } from "@/lib/match";
import {
  answerSearch,
  isNewSearch,
  nextSearch,
  promptFor,
  type Search,
} from "@/lib/chat-search";
import { formatPrice, requirementMessage } from "@/lib/property-utils";
import { useProperties } from "@/lib/use-properties";
import type { Property } from "@/lib/types";
import { criteria, MatchList, messages } from "./Advisor";
import { WhatsAppButton } from "./WhatsAppButton";

type Turn = {
  query: string;
  reply?: string;
  search?: Search;
  fresh?: boolean;
  action?: "office" | "agent" | "retry";
  listing?: string;
  retryAt?: number;
  local?: boolean;
};

// Browser memory only. Keep the conversation when a buyer follows a listing link.
let conversation: Turn[] = [];
const summary = (brief: Brief) =>
  criteria(brief)
    .map((t) => t.label)
    .join(" · ");
const example = "Lahore mein 2 crore tak flat khareedna hai";

function matching(properties: Property[], brief: Brief) {
  return properties
    .filter((p) => matchesBrief(p, brief))
    .sort((a, b) => a.price - b.price);
}
function listingFacts(p: Property) {
  return [
    p.title,
    p.location,
    p.soldOut ? "Sold out" : p.purpose,
    formatPrice(p.price),
    p.area,
    p.bedrooms + " beds",
    p.bathrooms + " baths",
    ...p.features,
  ]
    .join(" · ")
    .slice(0, 420);
}
function Retry({ until, run }: { until?: number; run: () => void }) {
  const [now, setNow] = useState(Date.now);
  const seconds = Math.ceil(((until || 0) - now) / 1000);
  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setNow(Date.now()), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);
  return (
    <button disabled={seconds > 0} onClick={run} className="chat-more">
      {seconds > 0 ? "Try again in " + seconds + "s" : "Try again"}
    </button>
  );
}

function Matches({
  brief,
  properties,
  close,
}: {
  brief: Brief;
  properties: Property[];
  close: () => void;
}) {
  const [all, setAll] = useState(false);
  const list = matching(properties, brief);
  return (
    <>
      <b>
        {list.length === 0
          ? "Koi exact match nahi mila."
          : list.length === 1
            ? "1 property mili"
            : list.length + " properties mili hain"}
      </b>
      <small>{summary(brief)}</small>
      {list.length > 0 && (
        <MatchList items={all ? list : list.slice(0, 2)} close={close} />
      )}
      {list.length > 2 && !all && (
        <button className="chat-more" onClick={() => setAll(true)}>
          See all {list.length} matches
        </button>
      )}
      {!list.length && (
        <p>
          Budget ya area badal kar dekhein. Koi filter hatana hai toh bata dein.
        </p>
      )}
    </>
  );
}

export function PropertyChat() {
  const path = usePathname();
  const { properties } = useProperties();
  const current = properties.find((p) => path === "/properties/" + p.id);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [opened, setOpened] = useState(false);
  const [used, setUsed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const controller = useRef<AbortController | null>(null);
  const active = turns
    .slice()
    .reverse()
    .find((t) => t.search)?.search;
  const previous = active?.brief;

  function open() {
    setUsed(true);
    setOpened(true);
    dialog.current?.showModal();
  }
  function close() {
    dialog.current?.close();
    if (location.hash === "#chat")
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
  }
  useEffect(() => {
    const controls = Array.from(
      document.querySelectorAll(".hero-guide, .poster > small, .finder"),
    ).reverse();
    if (!controls.length) return;
    const button = launcher.current!;
    // Keep the floating button off the search controls on small screens.
    const position = () => {
      const { left, height } = button.getBoundingClientRect();
      const bottom = innerHeight - parseFloat(getComputedStyle(button).bottom);
      let lift = 0;
      for (const control of controls) {
        const rect = control.getBoundingClientRect();
        if (
          rect.right + 6 > left &&
          rect.top > 140 &&
          rect.top < bottom - lift + 6 &&
          rect.bottom > bottom - lift - height - 6
        ) {
          lift = bottom - rect.top + 12;
        }
      }
      button.style.transform = lift ? "translateY(-" + lift + "px)" : "";
    };
    position();
    window.addEventListener("scroll", position, { passive: true });
    window.addEventListener("resize", position);
    return () => {
      window.removeEventListener("scroll", position);
      window.removeEventListener("resize", position);
    };
  }, [path]);
  useEffect(() => {
    setTurns(conversation);
    const requested = () => {
      if (location.hash === "#chat") open();
    };
    requested();
    window.addEventListener("hashchange", requested);
    return () => {
      controller.current?.abort();
      window.removeEventListener("hashchange", requested);
    };
  }, []);
  useEffect(() => {
    if (!opened) return;
    const panel = dialog.current!;
    const viewport = window.visualViewport;
    const resize = () => {
      panel.style.setProperty(
        "--chat-height",
        (viewport?.height ?? innerHeight) + "px",
      );
      panel.style.setProperty("--chat-top", (viewport?.offsetTop ?? 0) + "px");
    };
    resize();
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    if (matchMedia("(pointer: fine)").matches)
      input.current?.focus({ preventScroll: true });
    return () => {
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
    };
  }, [opened]);
  useEffect(() => {
    if (!opened || !thread.current) return;
    const box = thread.current;
    if (!turns.length && !pending) {
      box.scrollTop = 0;
      return;
    }
    box.scrollTop = box.scrollHeight;
    const last = box.lastElementChild;
    if (last && last.clientHeight > box.clientHeight)
      last.scrollIntoView({ block: "start" });
  }, [opened, pending, turns]);

  function append(turn: Turn) {
    conversation = [...turns.slice(-11), turn];
    setTurns(conversation);
  }
  function reset() {
    controller.current?.abort();
    controller.current = null;
    setPending("");
    setDraft("");
    conversation = [];
    setTurns([]);
    input.current?.focus();
  }
  function askNext(query: string, search: Search, fresh = false) {
    append({ query, search, reply: promptFor(search).text, fresh });
  }
  async function send(text: string) {
    const query = text.trim();
    if (!query || controller.current) return;
    setDraft("");
    if (/@|gsk_|(?:\+?92|03)[\s-]?\d{2,3}[\s-]?\d{7}\b/i.test(query)) {
      append({
        query: "[Personal details removed]",
        reply: messages.personal,
        local: true,
      });
      return;
    }
    if (isNewSearch(query) && !(active && /^properties dikhao$/i.test(query))) {
      askNext(query, nextSearch(), true);
      return;
    }
    const answer = answerSearch(query, active);
    if (answer) {
      askNext(query, answer);
      return;
    }
    const start = turns.map((t) => !!t.fresh).lastIndexOf(true);
    const recent = turns
      .slice(Math.max(start, 0))
      .filter((t) => t.reply && !t.local && t.action !== "retry")
      .slice(-3)
      .flatMap((t) => [t.query, t.reply!]);
    const visible = (
      current
        ? [current]
        : active?.step === "results"
          ? matching(properties, active.brief).slice(0, 2)
          : []
    )
      .map(listingFacts)
      .filter((s) => !/@|gsk_|(?:\+?92|03)[\s-]?\d{2,3}[\s-]?\d{7}\b/i.test(s));
    const request = new AbortController();
    controller.current = request;
    setPending(query);
    try {
      const response = await fetch("/api/property-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat: true, query, previous, recent, visible }),
        signal: request.signal,
      });
      const data = await response.json();
      if (request.signal.aborted) return;
      if (response.ok && data.brief)
        askNext(query, nextSearch(data.brief, active?.skipped));
      else if (response.ok && data.reply)
        append({ query, reply: data.reply, action: data.action });
      else if (data.error === "clarify" && active && active.step !== "results")
        askNext(query, active);
      else
        append({
          query,
          reply:
            data.error === "busy"
              ? "Abhi kaafi messages aa rahe hain. Thori der mein dobara try karein."
              : messages[data.error] || messages.offline,
          local: true,
          retryAt: data.retryAfter
            ? Date.now() + data.retryAfter * 1000
            : undefined,
          action: response.status >= 429 ? "retry" : undefined,
        });
    } catch {
      if (!request.signal.aborted)
        append({ query, reply: messages.offline, action: "retry" });
    } finally {
      if (!request.signal.aborted) {
        controller.current = null;
        setPending("");
      }
    }
  }
  const welcome = !turns.length && !pending;
  return (
    <>
      <button
        ref={launcher}
        className="chat-launch"
        title="Chat with AI Property Advisor"
        data-used={used || turns.length ? "" : undefined}
        aria-label="AI Chat with Property Advisor"
        aria-haspopup="dialog"
        aria-expanded={opened}
        onClick={open}
      >
        <MessageCircleMore aria-hidden="true" />
        AI Chat
      </button>
      <dialog
        ref={dialog}
        tabIndex={-1}
        className="property-chat"
        aria-labelledby="chat-title"
        onCancel={close}
        onClose={() => setOpened(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {opened && (
          <div className="chat-frame">
            <div className="chat-head">
              <span>
                <Sparkles size={21} />
              </span>
              <div>
                <small>{agencyConfig.name}</small>
                <h2 id="chat-title">AI Property Advisor</h2>
              </div>
              {!welcome && (
                <button
                  aria-label="Start new chat"
                  title="Start new chat"
                  onClick={reset}
                >
                  <RotateCcw size={18} />
                </button>
              )}
              <button aria-label="Close chat" onClick={close}>
                <X size={22} />
              </button>
            </div>
            <div
              className="chat-thread"
              role="log"
              aria-label="Conversation"
              ref={thread}
            >
              {welcome && (
                <div className="chat-intro">
                  <strong>Assalam-o-Alaikum!</strong>
                  <p>Aaj main aapki kya madad kar sakta hoon?</p>
                </div>
              )}
              {welcome && (
                <div className="chat-starters">
                  {current && (
                    <button
                      onClick={() =>
                        append({
                          query: "About this property",
                          listing: current.id,
                        })
                      }
                    >
                      <House size={17} />
                      About this property
                      <ArrowUpRight size={16} />
                    </button>
                  )}
                  <button onClick={() => send("Buy a property")}>
                    <House size={17} />
                    Buy a property
                    <ArrowUpRight size={16} />
                  </button>
                  <button onClick={() => send("Find a rental")}>
                    <KeyRound size={17} />
                    Find a rental
                    <ArrowUpRight size={16} />
                  </button>
                  <button
                    onClick={() =>
                      append({ query: "Office address", action: "office" })
                    }
                  >
                    <MapPin size={17} />
                    Office & directions
                    <ArrowUpRight size={16} />
                  </button>
                  {!current && (
                    <button
                      className="chat-example"
                      onClick={() => send(example)}
                    >
                      <span>
                        <small>Try a search</small>
                        {example}
                      </span>
                      <ArrowUpRight size={17} />
                    </button>
                  )}
                </div>
              )}
              {turns.map((t, i) => {
                const listing =
                  t.listing && properties.find((p) => p.id === t.listing);
                return (
                  <div key={i + t.query} className="chat-turn">
                    <p className="chat-mine">{t.query}</p>
                    <div className="chat-answer" dir="auto">
                      {t.search?.step === "review" && (
                        <div className="chat-review">
                          <b>Aapki preferences</b>
                          <p>
                            {summary(t.search.brief) ||
                              "All available properties"}
                          </p>
                        </div>
                      )}
                      {t.reply && <p>{t.reply}</p>}
                      {t.listing &&
                        (listing ? (
                          <>
                            <b>{listing.title}</b>
                            <p>
                              {listing.location} · {listing.area} ·{" "}
                              {listing.soldOut
                                ? "Sold out"
                                : formatPrice(listing.price) +
                                  " · " +
                                  listing.purpose}
                            </p>
                            <p>{listing.features.join(" · ")}</p>
                            <WhatsAppButton
                              property={listing}
                              label="Ask about this listing"
                              className="chat-more"
                            />
                          </>
                        ) : (
                          <p>Listing unavailable.</p>
                        ))}
                      {t.action === "office" && (
                        <>
                          <p>{agencyConfig.address}</p>
                          <a
                            href={directions}
                            className="chat-more"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Get directions <ArrowUpRight size={15} />
                          </a>
                        </>
                      )}
                      {t.action === "agent" && (
                        <a className="chat-more" href={telephone}>
                          <Phone size={15} />
                          {agencyConfig.whatsappDisplay}
                        </a>
                      )}
                      {t.search &&
                        t.search.step !== "results" &&
                        i === turns.length - 1 &&
                        !pending && (
                          <div className="chat-choices">
                            {promptFor(t.search).options.map((option) => (
                              <button key={option} onClick={() => send(option)}>
                                {option}
                              </button>
                            ))}
                            {t.search.step !== "review" &&
                              t.search.step !== "edit" &&
                              t.search.step !== "purpose" && (
                                <button
                                  className="chat-skip"
                                  onClick={() => send("Skip")}
                                >
                                  Skip
                                </button>
                              )}
                          </div>
                        )}
                      {t.action === "retry" &&
                        i === turns.length - 1 &&
                        !pending && (
                          <Retry until={t.retryAt} run={() => send(t.query)} />
                        )}
                      {t.search?.step === "results" &&
                        (t.search !== active ? (
                          <details className="chat-previous">
                            <summary>Pichli search dekhein</summary>
                            <Matches
                              brief={t.search.brief}
                              properties={properties}
                              close={close}
                            />
                          </details>
                        ) : (
                          <Matches
                            brief={t.search.brief}
                            properties={properties}
                            close={close}
                          />
                        ))}
                    </div>
                  </div>
                );
              })}
              {pending && (
                <div>
                  <p className="chat-mine">{pending}</p>
                  <p className="chat-busy">
                    <span className="sr-only">Advisor is typing</span>
                    <i />
                    <i />
                    <i />
                  </p>
                </div>
              )}
            </div>
            <div className="chat-foot">
              <div className="chat-links">
                {current &&
                !welcome &&
                !pending &&
                turns[turns.length - 1]?.listing !== current.id ? (
                  <button
                    className="chat-more"
                    onClick={() =>
                      append({
                        query: "About this property",
                        listing: current.id,
                      })
                    }
                  >
                    About this property
                  </button>
                ) : (
                  <span>Demo listings</span>
                )}
                <WhatsAppButton
                  className="chat-agent"
                  label="WhatsApp agent"
                  property={!previous ? current : undefined}
                  message={
                    previous && summary(previous)
                      ? "Hello, please help me find a property. " +
                        summary(previous)
                      : requirementMessage()
                  }
                />
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void send(draft);
                }}
              >
                <textarea
                  aria-label="Message AI Property Advisor"
                  ref={input}
                  rows={1}
                  maxLength={400}
                  value={draft}
                  placeholder="Roman Urdu or English…"
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing
                    ) {
                      e.preventDefault();
                      void send(draft);
                    }
                  }}
                />
                <button
                  aria-label="Send message"
                  disabled={!!pending || !draft.trim()}
                >
                  <ArrowUp size={21} />
                </button>
              </form>
              <small>
                Groq processes recent chat. Leave out personal details.
              </small>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
