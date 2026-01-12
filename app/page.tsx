"use client";

import { useState } from "react";

type CheckResult = {
  name: string;
  domains: Array<{ tld: string; available: boolean | null; url: string }>;
  platforms: Array<{
    platform: string;
    available: boolean | null;
    url: string;
  }>;
};

const AVAILABLE_DOMAINS = [
  "com",
  "io",
  "dev",
  "app",
  "xyz",
  "co",
  "net",
  "org",
  "ai",
  "game",
];

export default function Page() {
  const [input, setInput] = useState("");
  const [selectedDomains, setSelectedDomains] = useState<string[]>([
    "com",
    "io",
  ]);
  const [checkX, setCheckX] = useState(true);
  const [results, setResults] = useState<CheckResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentlyChecking, setCurrentlyChecking] = useState<string | null>(
    null
  );

  const toggleDomain = (domain: string) => {
    setSelectedDomains((prev) =>
      prev.includes(domain)
        ? prev.filter((d) => d !== domain)
        : [...prev, domain]
    );
  };

  const handleCheck = async () => {
    const names = input
      .split(/[\n,\s]+/)
      .map((n) => n.trim().toLowerCase())
      .filter((n) => n.length > 0);

    if (names.length === 0) return;

    setLoading(true);
    setResults([]);

    for (const name of names) {
      setCurrentlyChecking(name);
      try {
        const resp = await fetch("/api/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            domains: selectedDomains,
            platforms: checkX ? ["x"] : [],
          }),
        });

        if (resp.ok) {
          const data = await resp.json();
          setResults((prev) => [...prev, data]);
        }
      } catch (err) {
        console.error("Check failed:", err);
      }
    }

    setCurrentlyChecking(null);
    setLoading(false);
  };

  const fullyAvailable = results.filter((r) => {
    const allDomainsAvailable = r.domains.every((d) => d.available === true);
    const allPlatformsAvailable = r.platforms.every(
      (p) => p.available === true
    );
    return allDomainsAvailable && allPlatformsAvailable;
  });

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-2xl px-6 py-16">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <span className="inline-block w-2 h-2 rounded-full bg-[var(--accent-100)]" />
            <span className="text-xs font-mono uppercase tracking-wide text-[var(--neutral-500)]">
              Tool
            </span>
          </div>
          <h1 className="text-3xl font-normal tracking-tight mb-3">
            Name Checker
          </h1>
          <p className="text-sm text-[var(--neutral-500)] max-w-md">
            Check domain and X handle availability. Enter names separated by
            commas, spaces, or new lines.
          </p>
        </div>

        {/* Input Section */}
        <div className="border rounded-lg bg-white p-6 mb-8">
          <textarea
            className="w-full h-24 bg-transparent text-sm font-mono resize-none outline-none placeholder:text-[var(--neutral-400)]"
            placeholder="mybrand, coolproject, acmeco"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <div className="border-t pt-4 mt-4">
            <div className="flex flex-wrap gap-6">
              {/* Domains */}
              <div className="flex-1 min-w-[200px]">
                <p className="text-xs font-mono uppercase tracking-wide text-[var(--neutral-500)] mb-3">
                  Domains
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABLE_DOMAINS.map((domain) => (
                    <button
                      key={domain}
                      onClick={() => toggleDomain(domain)}
                      className={`px-2 py-1 text-xs font-mono rounded border transition-all ${
                        selectedDomains.includes(domain)
                          ? "bg-[var(--dark-base-primary)] text-white border-[var(--dark-base-primary)]"
                          : "bg-transparent text-[var(--neutral-600)] border-[var(--neutral-200)] hover:border-[var(--neutral-400)]"
                      }`}
                    >
                      .{domain}
                    </button>
                  ))}
                </div>
              </div>

              {/* Platforms */}
              <div>
                <p className="text-xs font-mono uppercase tracking-wide text-[var(--neutral-500)] mb-3">
                  Platforms
                </p>
                <button
                  onClick={() => setCheckX(!checkX)}
                  className={`px-2 py-1 text-xs font-mono rounded border transition-all ${
                    checkX
                      ? "bg-[var(--dark-base-primary)] text-white border-[var(--dark-base-primary)]"
                      : "bg-transparent text-[var(--neutral-600)] border-[var(--neutral-200)] hover:border-[var(--neutral-400)]"
                  }`}
                >
                  X / Twitter
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleCheck}
            disabled={loading || !input.trim()}
            className="mt-6 w-full py-2.5 text-xs font-mono uppercase tracking-wide rounded border border-[var(--dark-base-primary)] bg-[var(--dark-base-primary)] text-white hover:bg-[var(--neutral-900)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? `Checking ${currentlyChecking}...` : "Check Names →"}
          </button>
        </div>

        {/* Results */}
        {results.length > 0 && (
          <div className="space-y-6">
            {/* Fully Available */}
            {fullyAvailable.length > 0 && (
              <div className="border rounded-lg bg-white p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="inline-block w-2 h-2 rounded-full bg-[var(--color-emerald-500)]" />
                  <span className="text-xs font-mono uppercase tracking-wide text-[var(--neutral-500)]">
                    Fully Available
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {fullyAvailable.map((r) => (
                    <span
                      key={r.name}
                      className="px-3 py-1.5 text-sm font-mono bg-[var(--light-base-secondary)] rounded"
                    >
                      {r.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Results Table */}
            <div className="border rounded-lg bg-white overflow-hidden">
              <div className="px-6 py-4 border-b">
                <span className="text-xs font-mono uppercase tracking-wide text-[var(--neutral-500)]">
                  Results · {results.length} name
                  {results.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-[var(--light-base-secondary)]">
                      <th className="px-6 py-3 text-left text-xs font-mono uppercase tracking-wide text-[var(--neutral-500)]">
                        Name
                      </th>
                      {selectedDomains.map((d) => (
                        <th
                          key={d}
                          className="px-4 py-3 text-center text-xs font-mono uppercase tracking-wide text-[var(--neutral-500)]"
                        >
                          .{d}
                        </th>
                      ))}
                      {checkX && (
                        <th className="px-4 py-3 text-center text-xs font-mono uppercase tracking-wide text-[var(--neutral-500)]">
                          X
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {results.map((result) => (
                      <tr key={result.name} className="hover:bg-[var(--light-base-secondary)]/50">
                        <td className="px-6 py-3 font-mono text-sm">
                          {result.name}
                        </td>
                        {result.domains.map((d) => (
                          <td key={d.tld} className="px-4 py-3 text-center">
                            <a
                              href={d.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono transition-opacity hover:opacity-70 ${
                                d.available === true
                                  ? "text-[var(--color-emerald-500)]"
                                  : d.available === false
                                  ? "text-[var(--neutral-500)]"
                                  : "text-[var(--color-orange-500)]"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  d.available === true
                                    ? "bg-[var(--color-emerald-500)]"
                                    : d.available === false
                                    ? "bg-[var(--neutral-400)]"
                                    : "bg-[var(--color-orange-500)]"
                                }`}
                              />
                              {d.available === true ? "free" : d.available === false ? "taken" : "?"}
                            </a>
                          </td>
                        ))}
                        {result.platforms.map((p) => (
                          <td key={p.platform} className="px-4 py-3 text-center">
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono transition-opacity hover:opacity-70 ${
                                p.available === true
                                  ? "text-[var(--color-emerald-500)]"
                                  : p.available === false
                                  ? "text-[var(--neutral-500)]"
                                  : "text-[var(--color-orange-500)]"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  p.available === true
                                    ? "bg-[var(--color-emerald-500)]"
                                    : p.available === false
                                    ? "bg-[var(--neutral-400)]"
                                    : "bg-[var(--color-orange-500)]"
                                }`}
                              />
                              {p.available === true ? "free" : p.available === false ? "taken" : "?"}
                            </a>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-6 text-xs font-mono text-[var(--neutral-500)]">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-emerald-500)]" />
                free
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--neutral-400)]" />
                taken
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-orange-500)]" />
                unknown
              </span>
              <span className="text-[var(--neutral-400)]">
                · click to open
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

