"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const QUICK_PROMPTS = [
  { index: "01", text: "I want to build full stack, give me best repo" },
  { index: "02", text: "Give me reverse engineering wale repo" },
  { index: "03", text: "Best AI agents & MCP servers" },
  { index: "04", text: "Best React UI component libraries" },
];

const LAUNCHER_CHIPS = [
  "Full-stack Next.js starter",
  "Reverse engineering wale repo",
  "AI agents & MCP servers",
];

const SPEECH_BUBBLES = [
  "TELL ME WHAT YOU WANT TO BUILD",
  "ENGLISH OR HINGLISH, ANY STACK",
  "I MATCH IT TO LIVE GITHUB REPOS",
];

function formatStars(count) {
  if (typeof count !== "number" || Number.isNaN(count)) return "—";
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(count);
}

export default function RepoChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState("");
  const [cycleIndex, setCycleIndex] = useState(0);
  const [petStep, setPetStep] = useState(0);

  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(el.scrollHeight, 120);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > 120 ? "auto" : "hidden";
  }, [input]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) return undefined;
    const cycleTimer = setInterval(() => {
      setCycleIndex((prev) => prev + 1);
    }, 6800);
    const petTimer = setInterval(() => {
      setPetStep((prev) => (prev + 1) % 4);
    }, 3100);
    return () => {
      clearInterval(cycleTimer);
      clearInterval(petTimer);
    };
  }, [open]);

  async function sendMessage(rawText) {
    const text = String(rawText ?? input).trim();
    if (!text || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      repos: [],
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Could not get recommendations.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          text: payload.reply,
          repos: Array.isArray(payload.repos) ? payload.repos : [],
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text: error?.message || "Something went wrong. Please try again.",
          isError: true,
          repos: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function copyClone(slug) {
    const cmd = `git clone https://github.com/${slug}.git`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(""), 1600);
    } catch {
      // Ignore clipboard failures
    }
  }

  const petLeftPct = [10, 42, 68, 26][petStep];
  const petFacingLeft = petStep === 3;
  const activeSpeech = SPEECH_BUBBLES[cycleIndex % SPEECH_BUBBLES.length];
  const activeChip = LAUNCHER_CHIPS[cycleIndex % LAUNCHER_CHIPS.length];

  return (
    <>
      {open ? (
        <div className="brb-panel-wrap">
          <div className="brb-pet-peek" aria-hidden="true">
            <div className="brb-pet-head">
              <span className="brb-pet-eyes">
                <span className="brb-pet-eye" />
                <span className="brb-pet-eye" />
              </span>
            </div>
          </div>

          <aside
            className="brb-panel"
            role="dialog"
            aria-label="Ask Good Repo"
          >
            <header className="brb-header">
              <div>
                <h2 className="brb-header-title">Ask Good Repo</h2>
                <p className="brb-header-sub">Live GitHub. Real matches only.</p>
              </div>
              <div className="brb-header-controls">
                {messages.length > 0 ? (
                  <button
                    type="button"
                    className="brb-reset-btn"
                    onClick={() => setMessages([])}
                  >
                    Clear
                  </button>
                ) : null}
                <button
                  type="button"
                  className="brb-close-btn"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                >
                  ✕
                </button>
              </div>
            </header>

            <div className="brb-body" ref={listRef}>
              {messages.length === 0 ? (
                <div className="brb-empty">
                  <h3 className="brb-empty-title">What do you want to build?</h3>
                  <p className="brb-empty-desc">
                    Ask in plain English or Hinglish. I scout live GitHub
                    repositories and surface the strongest matches.
                  </p>

                  <div className="brb-chips" aria-label="Example searches">
                    {QUICK_PROMPTS.map((item) => (
                      <button
                        key={item.index}
                        type="button"
                        className="brb-chip"
                        onClick={() => sendMessage(item.text)}
                      >
                        <span className="brb-chip-num">{item.index}</span>
                        <span className="brb-chip-text">{item.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="brb-thread">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`brb-turn brb-turn-${msg.role}`}
                    >
                      <div className={`brb-bubble brb-bubble-${msg.role}`}>
                        <p className={msg.isError ? "brb-error-text" : undefined}>
                          {msg.text}
                        </p>

                        {msg.repos?.length ? (
                          <div className="brb-repo-list">
                            {msg.repos.map((repo) => (
                              <article
                                key={repo.full_name}
                                className="brb-repo-card"
                              >
                                <div className="brb-repo-top">
                                  <span className="brb-repo-slug">
                                    {repo.full_name}
                                  </span>
                                  <span className="brb-repo-stars">
                                    ★ {formatStars(repo.stargazers_count)}
                                  </span>
                                </div>
                                {repo.description ? (
                                  <p className="brb-repo-desc">
                                    {repo.description}
                                  </p>
                                ) : null}
                                <div className="brb-repo-foot">
                                  {repo.language ? (
                                    <span className="brb-repo-lang">
                                      {repo.language}
                                    </span>
                                  ) : null}
                                  <div className="brb-repo-actions">
                                    <Link
                                      href={`/repo/${repo.full_name}`}
                                      className="brb-repo-btn"
                                      onClick={() => setOpen(false)}
                                    >
                                      Inspect →
                                    </Link>
                                    <button
                                      type="button"
                                      className="brb-repo-btn"
                                      onClick={() => copyClone(repo.full_name)}
                                    >
                                      {copiedSlug === repo.full_name
                                        ? "Copied!"
                                        : "Clone"}
                                    </button>
                                    <a
                                      href={repo.html_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="brb-repo-btn"
                                    >
                                      GitHub ↗
                                    </a>
                                  </div>
                                </div>
                              </article>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}

                  {loading ? (
                    <div className="brb-turn brb-turn-assistant">
                      <div className="brb-bubble brb-bubble-assistant">
                        <p className="brb-loading-text">
                          Scouting live GitHub repositories…
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            <form
              className="brb-footer"
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
            >
              <label htmlFor="ai-repo-search" className="sr-only">
                Ask for a GitHub repository
              </label>
              <textarea
                ref={inputRef}
                id="ai-repo-search"
                rows={1}
                className="brb-input"
                placeholder="Ask what you want to build…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                disabled={loading}
              />
              <button
                type="submit"
                className="brb-send-btn"
                disabled={loading || !input.trim()}
              >
                Ask
              </button>
            </form>
          </aside>
        </div>
      ) : (
        <div className="brb-launcher-wrap">
          <div className="brb-speech" aria-hidden="true">
            <span key={activeSpeech} className="brb-speech-text">
              {activeSpeech}
            </span>
            <span className="brb-speech-tail" />
          </div>

          <div className="brb-launcher-box">
            <div className="brb-pet-stage" aria-hidden="true">
              <div
                className={`brb-pet-walker${petFacingLeft ? " is-left" : ""}`}
                style={{ left: `${petLeftPct}%` }}
              >
                <div className="brb-pet-head is-walking">
                  <span className="brb-pet-eyes">
                    <span className="brb-pet-eye" />
                    <span className="brb-pet-eye" />
                  </span>
                </div>
                <div className="brb-pet-feet">
                  <span className="brb-pet-foot foot-a" />
                  <span className="brb-pet-foot foot-b" />
                </div>
                <span className="brb-pet-shadow" />
              </div>
            </div>

            <button
              type="button"
              className="brb-launcher-btn"
              aria-label="Ask AI about repositories"
              onClick={() => setOpen(true)}
            >
              <span className="brb-launcher-left">
                <span className="brb-caret" aria-hidden="true" />
                <span key={activeChip} className="brb-chip-cycle">
                  {activeChip}
                </span>
              </span>
              <span className="brb-launcher-cta">ASK</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
