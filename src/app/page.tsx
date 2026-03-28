"use client";

import React, { useState, useEffect, FormEvent } from "react";
import axios from "axios";

interface Lead {
  name?: string;
  website?: string;
  email?: string;
  critique?: string;
}

type ToastKind = "ok" | "err" | "inf";
interface Toast {
  id: number;
  msg: string;
  kind: ToastKind;
}

const FontLoader = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.href =
      "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Outfit:wght@400;500;600;700;800&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);
  return null;
};

const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:       #0a0a0d;
    --surf:     #111116;
    --surf2:    #18181f;
    --border:   #222230;
    --border2:  #2e2e40;
    --accent:   #c8ff00;
    --accent-d: #a8d900;
    --text:     #eeeef5;
    --sub:      #8888a0;
    --ok:       #34d984;
    --err:      #ff4466;
    --info:     #4488ff;
    --mono:     'IBM Plex Mono', monospace;
    --sans:     'Outfit', sans-serif;
  }

  html, body { height: 100%; background: var(--bg); color: var(--text); font-family: var(--sans); }

  .app { display: flex; height: 100dvh; overflow: hidden; }

  .sb {
    width: 196px; flex-shrink: 0;
    background: var(--surf);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column; overflow: hidden;
  }

  .sb-brand {
    padding: 18px 16px; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 10px; flex-shrink: 0;
  }

  .sb-brand-icon {
    width: 28px; height: 28px; background: var(--accent);
    border-radius: 6px; display: grid; place-items: center;
    flex-shrink: 0; color: #0a0a0d;
  }

  .sb-brand-name { font-size: 14px; font-weight: 700; color: var(--text); white-space: nowrap; }

  .sb-nav { padding: 12px 8px; flex: 1; overflow-y: auto; }

  .sb-item {
    display: flex; align-items: center; gap: 8px; padding: 8px 10px;
    border-radius: 7px; font-size: 13px; font-weight: 500; color: var(--sub);
    cursor: pointer; border: none; background: none; width: 100%; text-align: left;
    transition: color .15s, background .15s; margin-bottom: 2px;
    white-space: nowrap; font-family: var(--sans);
  }
  .sb-item:hover { color: var(--text); background: var(--surf2); }
  .sb-item.on    { background: rgba(200,255,0,.12); color: var(--accent); font-weight: 600; }

  .sb-footer {
    padding: 12px 16px; border-top: 1px solid var(--border);
    font-family: var(--mono); font-size: 10px; color: var(--sub); flex-shrink: 0;
  }

  .main { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow: hidden; }

  .topbar {
    height: 50px; min-height: 50px; background: var(--surf);
    border-bottom: 1px solid var(--border); display: flex;
    align-items: center; justify-content: space-between;
    padding: 0 24px; flex-shrink: 0;
  }

  .topbar-title { font-size: 14px; font-weight: 700; letter-spacing: -.2px; }

  .status-pill {
    display: flex; align-items: center; gap: 6px;
    background: var(--surf2); border: 1px solid var(--border);
    border-radius: 999px; padding: 4px 12px;
    font-family: var(--mono); font-size: 10.5px; color: var(--sub);
  }

  .sdot { width: 6px; height: 6px; border-radius: 50%; background: var(--ok); flex-shrink: 0; }
  .sdot.busy { background: var(--accent); box-shadow: 0 0 8px var(--accent); animation: blink 1s ease-in-out infinite; }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.3} }

  /* Two-pane split */
  .body { flex: 1; min-height: 0; display: flex; overflow: hidden; }

  /* LEFT pane: form with pinned button */
  .pane-form {
    width: 340px; flex-shrink: 0;
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column; overflow: hidden;
    background: var(--surf);
  }

  .pane-head {
    padding: 14px 20px; border-bottom: 1px solid var(--border);
    font-family: var(--mono); font-size: 10px; font-weight: 600;
    text-transform: uppercase; letter-spacing: 1px; color: var(--sub); flex-shrink: 0;
  }

  /* Fields scroll independently */
  .pane-scroll {
    flex: 1; overflow-y: auto; padding: 16px 20px;
    scrollbar-width: thin; scrollbar-color: var(--border2) transparent;
  }
  .pane-scroll::-webkit-scrollbar { width: 4px; }
  .pane-scroll::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 4px; }

  /* Button always visible here */
  .pane-footer {
    padding: 14px 20px; border-top: 1px solid var(--border);
    flex-shrink: 0; background: var(--surf);
  }

  /* RIGHT pane */
  .pane-results { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow: hidden; }

  .stats-row { display: flex; border-bottom: 1px solid var(--border); flex-shrink: 0; }
  .stat { flex: 1; padding: 14px 20px; border-right: 1px solid var(--border); }
  .stat:last-child { border-right: none; }

  .stat-num {
    font-family: var(--mono); font-size: 26px; font-weight: 600;
    line-height: 1; margin-bottom: 4px; color: var(--text); letter-spacing: -1px;
  }
  .stat-num.hi { color: var(--accent); }
  .stat-lbl { font-size: 9.5px; font-weight: 600; color: var(--sub); text-transform: uppercase; letter-spacing: .9px; }

  .results-head {
    padding: 12px 20px; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; justify-content: space-between;
    flex-shrink: 0; font-family: var(--mono); font-size: 10px;
    font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: var(--sub);
  }

  .results-scroll {
    flex: 1; overflow-y: auto;
    scrollbar-width: thin; scrollbar-color: var(--border2) transparent;
  }
  .results-scroll::-webkit-scrollbar { width: 4px; }
  .results-scroll::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 4px; }

  /* Form fields */
  .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
  .lbl { font-size: 10px; font-weight: 600; color: var(--sub); text-transform: uppercase; letter-spacing: .8px; font-family: var(--mono); }

  .inp {
    background: var(--bg); border: 1px solid var(--border2); border-radius: 7px;
    padding: 9px 12px; font-size: 13px; font-family: var(--sans);
    color: var(--text); outline: none; width: 100%;
    transition: border-color .15s, box-shadow .15s;
  }
  .inp:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(200,255,0,.1); }
  .inp::placeholder { color: var(--sub); opacity: .6; }
  textarea.inp { resize: vertical; min-height: 72px; font-size: 12.5px; line-height: 1.5; }

  .sl-wrap { display: flex; flex-direction: column; gap: 7px; margin-bottom: 14px; }
  .sl-row  { display: flex; align-items: center; gap: 10px; }
  .sl { flex: 1; -webkit-appearance: none; height: 3px; border-radius: 3px; outline: none; cursor: pointer; }
  .sl::-webkit-slider-thumb {
    -webkit-appearance: none; width: 15px; height: 15px; border-radius: 50%;
    background: var(--accent); border: 3px solid var(--bg); box-shadow: 0 0 0 2px var(--accent);
    cursor: pointer; transition: transform .1s;
  }
  .sl::-webkit-slider-thumb:hover { transform: scale(1.2); }
  .sl-val { font-family: var(--mono); font-size: 12px; font-weight: 600; color: var(--accent); min-width: 20px; text-align: right; }
  .sl-marks { display: flex; justify-content: space-between; font-family: var(--mono); font-size: 9.5px; color: var(--sub); }

  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    border: none; border-radius: 7px; font-family: var(--sans); font-weight: 600;
    cursor: pointer; transition: all .15s; white-space: nowrap;
  }
  .btn-primary {
    background: var(--accent); color: #0a0a0d;
    width: 100%; padding: 12px 20px; font-size: 13.5px;
  }
  .btn-primary:hover:not(:disabled) { background: var(--accent-d); box-shadow: 0 4px 16px rgba(200,255,0,.25); transform: translateY(-1px); }
  .btn-primary:active:not(:disabled) { transform: none; box-shadow: none; }
  .btn-primary:disabled { opacity: .35; cursor: not-allowed; }

  .btn-sm {
    background: transparent; border: 1px solid var(--border2); color: var(--sub);
    padding: 5px 12px; font-size: 11.5px; font-family: var(--mono);
  }
  .btn-sm:hover:not(:disabled) { color: var(--text); border-color: var(--sub); }
  .btn-sm:disabled { opacity: .35; cursor: not-allowed; }

  .spinner {
    width: 14px; height: 14px;
    border: 2px solid rgba(10,10,13,.25); border-top-color: #0a0a0d;
    border-radius: 50%; animation: spin .65s linear infinite; display: inline-block;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .tbl { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  .tbl thead { position: sticky; top: 0; background: var(--surf); z-index: 1; }
  .tbl thead tr { border-bottom: 1px solid var(--border); }
  .tbl th {
    padding: 10px 16px; text-align: left; font-family: var(--mono);
    font-size: 9.5px; font-weight: 600; color: var(--sub);
    text-transform: uppercase; letter-spacing: 1px; white-space: nowrap;
  }
  .tbl td { padding: 12px 16px; border-bottom: 1px solid rgba(34,34,48,.5); vertical-align: top; line-height: 1.5; }
  .tbl tbody tr { transition: background .1s; }
  .tbl tbody tr:hover { background: rgba(255,255,255,.018); }
  .tbl tbody tr:last-child td { border-bottom: none; }

  .td-num  { font-family: var(--mono); font-size: 11px; color: var(--sub); width: 36px; }
  .td-co   { font-weight: 600; color: var(--text); white-space: nowrap; }
  .td-hook { color: #9090a8; font-size: 12px; line-height: 1.55; }

  .ext-link {
    display: inline-flex; align-items: center; gap: 4px;
    color: var(--accent); text-decoration: none;
    font-family: var(--mono); font-size: 11px; transition: opacity .15s; white-space: nowrap;
  }
  .ext-link:hover { opacity: .65; }

  .tag { display: inline-block; padding: 2px 7px; border-radius: 4px; font-family: var(--mono); font-size: 10.5px; white-space: nowrap; }
  .tag-ok { background: rgba(52,217,132,.1); color: var(--ok); border: 1px solid rgba(52,217,132,.2); }
  .tag-no { background: var(--surf2); color: var(--sub); border: 1px solid var(--border); }

  .empty {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    height: 100%; min-height: 240px; gap: 8px; color: var(--sub);
  }
  .empty-glyph { font-family: var(--mono); font-size: 20px; color: var(--border2); letter-spacing: 4px; }
  .empty-head  { font-size: 13px; font-weight: 600; }
  .empty-sub   { font-size: 12px; opacity: .6; }

  .pager {
    display: flex; align-items: center; justify-content: flex-end;
    gap: 4px; padding: 12px 16px; border-top: 1px solid var(--border); flex-shrink: 0;
  }
  .pg-btn {
    width: 28px; height: 28px; border: 1px solid var(--border);
    border-radius: 5px; background: none; color: var(--sub);
    font-family: var(--mono); font-size: 11px; display: grid; place-items: center;
    cursor: pointer; transition: all .12s;
  }
  .pg-btn:hover:not(:disabled) { color: var(--text); border-color: var(--sub); }
  .pg-btn:disabled { opacity: .3; cursor: default; }
  .pg-btn.on { background: var(--accent); color: #0a0a0d; border-color: var(--accent); font-weight: 700; }

  .toasts {
    position: fixed; bottom: 20px; right: 20px;
    display: flex; flex-direction: column; gap: 8px; z-index: 9999; pointer-events: none;
  }
  .toast {
    background: var(--surf2); border: 1px solid var(--border2); border-radius: 8px;
    padding: 10px 15px; font-size: 12.5px; display: flex; align-items: center; gap: 10px;
    box-shadow: 0 8px 28px rgba(0,0,0,.55); animation: toastIn .2s ease;
    min-width: 220px; max-width: 320px;
  }
  .toast.ok  { border-left: 3px solid var(--ok); }
  .toast.err { border-left: 3px solid var(--err); }
  .toast.inf { border-left: 3px solid var(--info); }
  @keyframes toastIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  @media (max-width: 900px) { .pane-form { width: 280px; } }
  @media (max-width: 640px) {
    .sb { display: none; }
    .body { flex-direction: column; }
    .pane-form { width: 100%; max-height: 55dvh; border-right: none; border-bottom: 1px solid var(--border); }
    .topbar { padding: 0 16px; }
  }
`;

let tid = 0;
function useToasts() {
  const [list, setList] = useState<Toast[]>([]);
  const push = (msg: string, kind: ToastKind) => {
    const id = ++tid;
    setList((p) => [...p, { id, msg, kind }]);
    setTimeout(() => setList((p) => p.filter((x) => x.id !== id)), 3500);
  };
  return {
    list,
    ok: (m: string) => push(m, "ok"),
    err: (m: string) => push(m, "err"),
    inf: (m: string) => push(m, "inf"),
  };
}

const IcoSearch = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);
const IcoDl = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
const IcoBot = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="10" rx="2" />
    <path d="M12 11V7" />
    <path d="M8 7h8" />
    <circle cx="8.5" cy="16" r="1" />
    <circle cx="15.5" cy="16" r="1" />
  </svg>
);
const IcoExt = () => (
  <svg
    width="10"
    height="10"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);
const IcoBolt = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M13 2L4 14h7l-2 8 9-12h-7l2-8z" />
  </svg>
);

export default function Dashboard() {
  const [loading, setLoading] = useState<boolean>(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [query, setQuery] = useState<string>("");
  const [apiKey, setApiKey] = useState<string>("");
  const [count, setCount] = useState<number>(5);
  const [focus, setFocus] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const PAGE = 10;
  const toast = useToasts();

  const total = leads.length;
  const withMail = leads.filter((l) => l.email && l.email !== "None").length;
  const coverage = total ? Math.round((withMail / total) * 100) : 0;
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const visible = leads.slice((page - 1) * PAGE, page * PAGE);
  const pct = ((count - 1) / 19) * 100;

  const exportCSV = () => {
    if (!leads.length) {
      toast.inf("No leads to export yet!");
      return;
    }
    const hdr = ["Company Name", "Website", "Email", "AI Critique"];
    const rows = leads.map((l) => [
      `"${l.name || ""}"`,
      `"${l.website || ""}"`,
      `"${l.email || ""}"`,
      `"${(l.critique || "").replace(/"/g, '""')}"`,
    ]);
    const blob = new Blob([[hdr, ...rows].map((r) => r.join(",")).join("\n")], {
      type: "text/csv",
    });
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(blob),
      download: "leads.csv",
    });
    a.click();
    toast.ok("Exported successfully!");
  };

  const submit = async (e: FormEvent | React.MouseEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      toast.err("Please enter a search query.");
      return;
    }
    if (!apiKey.startsWith("gsk_")) {
      toast.err("Groq API key must start with gsk_");
      return;
    }
    setLoading(true);
    toast.inf("Agent is scanning the web…");
    try {
      const { data } = await axios.post<{ status: string; leads: Lead[] }>(
        "https://outreach-lead-agent-backend.onrender.com/api/scrape",
        { query, count, custom_instruction: focus, api_key: apiKey },
      );
      if (data.status === "success") {
        setLeads(data.leads);
        setPage(1);
        toast.ok(`Found ${data.leads.length} leads!`);
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      toast.err(e?.response?.data?.detail || "Could not reach backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FontLoader />
      <style>{css}</style>

      <div className="app">
        {/* Sidebar */}
        <aside className="sb">
          <div className="sb-brand">
            <div className="sb-brand-icon">
              <IcoBolt />
            </div>
            <span className="sb-brand-name">LeadGen AI</span>
          </div>
          <nav className="sb-nav">
            <button className="sb-item on">
              <IcoSearch /> Run Scraper
            </button>
          </nav>
          <div className="sb-footer">v1.0.0 · groq</div>
        </aside>

        {/* Main */}
        <div className="main">
          {/* Topbar */}
          <div className="topbar">
            <span className="topbar-title">Dashboard</span>
            <div className="status-pill">
              <span className={`sdot${loading ? " busy" : ""}`} />
              {loading ? "running" : "ready"}
            </div>
          </div>

          {/* Split body */}
          <div className="body">
            {/* LEFT: Form pane */}
            <div className="pane-form">
              <div className="pane-head">Agent Controls</div>

              {/* Fields scroll if viewport is short */}
              <div className="pane-scroll">
                <div className="field">
                  <label className="lbl">Search Query</label>
                  <input
                    className="inp"
                    placeholder="e.g. plumbers in Manchester UK"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="lbl">Groq API Key (BYOK)</label>
                  <input
                    className="inp"
                    type="password"
                    placeholder="gsk_…"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                </div>

                <div className="sl-wrap">
                  <label className="lbl">Sites to Scan</label>
                  <div className="sl-row">
                    <input
                      className="sl"
                      type="range"
                      min={1}
                      max={20}
                      value={count}
                      onChange={(e) => setCount(+e.target.value)}
                      style={{
                        background: `linear-gradient(to right,var(--accent) 0%,var(--accent) ${pct}%,var(--border2) ${pct}%,var(--border2) 100%)`,
                      }}
                    />
                    <span className="sl-val">{count}</span>
                  </div>
                  <div className="sl-marks">
                    <span>1</span>
                    <span>5</span>
                    <span>10</span>
                    <span>15</span>
                    <span>20</span>
                  </div>
                </div>

                <div className="field">
                  <label className="lbl">
                    AI Focus&nbsp;
                    <span
                      style={{
                        textTransform: "none",
                        letterSpacing: 0,
                        fontWeight: 400,
                        opacity: 0.6,
                      }}
                    >
                      (optional)
                    </span>
                  </label>
                  <textarea
                    className="inp"
                    placeholder="e.g. Note if they offer 24/7 emergency callouts…"
                    value={focus}
                    onChange={(e) => setFocus(e.target.value)}
                  />
                </div>
              </div>

              {/* ── Button pinned here — always visible ── */}
              <div className="pane-footer">
                <button
                  className="btn btn-primary"
                  disabled={loading}
                  onClick={submit}
                >
                  {loading ? (
                    <>
                      <span className="spinner" /> Agent Running…
                    </>
                  ) : (
                    <>
                      <IcoBot /> Launch AI Scraper
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="pane-results">
              <div className="stats-row">
                <div className="stat">
                  <div className={`stat-num${total > 0 ? " hi" : ""}`}>
                    {total}
                  </div>
                  <div className="stat-lbl">Leads Found</div>
                </div>
              </div>

              <div className="results-head">
                <span>
                  Found Leads
                  {total > 0 && (
                    <span style={{ color: "var(--accent)", marginLeft: 8 }}>
                      ({total})
                    </span>
                  )}
                </span>
                <button
                  className="btn btn-sm"
                  onClick={exportCSV}
                  disabled={!total}
                >
                  <IcoDl /> Export CSV
                </button>
              </div>

              <div className="results-scroll">
                {leads.length === 0 ? (
                  <div className="empty">
                    <div className="empty-glyph">[ — ]</div>
                    <div className="empty-head">No leads yet</div>
                    <div className="empty-sub">
                      Configure the agent and hit Launch.
                    </div>
                  </div>
                ) : (
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Company</th>
                        <th>Website</th>
                        <th>Email</th>
                        <th>AI Sales Hook</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((lead, i) => (
                        <tr key={lead.website || i}>
                          <td className="td-num">
                            {(page - 1) * PAGE + i + 1}
                          </td>
                          <td className="td-co">{lead.name || "—"}</td>
                          <td>
                            {lead.website ? (
                              <a
                                href={lead.website}
                                target="_blank"
                                rel="noreferrer"
                                className="ext-link"
                              >
                                <IcoExt /> Visit
                              </a>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td>
                            {lead.email && lead.email !== "None" ? (
                              <span className="tag tag-ok">{lead.email}</span>
                            ) : (
                              <span className="tag tag-no">No email</span>
                            )}
                          </td>
                          <td className="td-hook">{lead.critique || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {pages > 1 && (
                <div className="pager">
                  <button
                    className="pg-btn"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    ‹
                  </button>
                  {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      className={`pg-btn${p === page ? " on" : ""}`}
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    className="pg-btn"
                    onClick={() => setPage((p) => Math.min(pages, p + 1))}
                    disabled={page === pages}
                  >
                    ›
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="toasts">
        {toast.list.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            {t.msg}
          </div>
        ))}
      </div>
    </>
  );
}
