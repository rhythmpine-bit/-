import { useState, useCallback, useMemo, memo } from "react";
import {
  DROIDS, TIERS, TIER_COLOR, TIER_FILTER, TIER_MULT,
  RARITY_ORDER, RARITY_COLOR, RAINBOW_GRAD_ID, SK, fN
} from "./data.js";
import DroidSVG, { RainbowGradDef } from "./components/DroidSVG.jsx";
import DroidCard from "./components/DroidCard.jsx";
import WipList from "./components/WipList.jsx";
import Rebirth from "./components/Rebirth.jsx";

// ── storage (localStorage) ──────────────────────────────────────
const storage = {
  get: key => { try { const v = localStorage.getItem(key); return v ? { value: v } : null; } catch { return null; } },
  set: (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } },
};

// ── Login ────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [inp, setInp] = useState(() => localStorage.getItem("droidex-last-user") || "");
  const [pw, setPw] = useState(() => localStorage.getItem("droidex-last-pw") || "");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");

  const handleLogin = () => {
    if (!inp.trim()) { setErr("ユーザー名を入力してください"); return; }
    if (!pw)         { setErr("パスワードを入力してください"); return; }
    setErr("");
    const savedPw = localStorage.getItem(`droidex-pw:${inp.trim()}`);
    if (!savedPw) {
      localStorage.setItem(`droidex-pw:${inp.trim()}`, pw);
    } else if (savedPw !== pw) {
      setErr("パスワードが違います"); return;
    }
    localStorage.setItem("droidex-last-user", inp.trim());
    localStorage.setItem("droidex-last-pw", pw);
    onLogin(inp.trim());
  };

  return (
    <div style={{ minHeight: "100vh", background: "#060a10", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Helvetica Neue',Arial,sans-serif" }}>
      <div style={{ position: "relative", background: "#0d1117", border: "1px solid #1f2937", borderRadius: 22, padding: "44px 32px", textAlign: "center", maxWidth: 360, width: "90%", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -70, left: "50%", transform: "translateX(-50%)", width: 240, height: 240, background: "radial-gradient(circle,#f9731612 0%,transparent 70%)", pointerEvents: "none" }} />
        <div style={{ fontSize: 62, marginBottom: 5, lineHeight: 1 }}>🤖</div>
        <h1 style={{ fontSize: 30, fontWeight: 900, letterSpacing: 5, margin: "0 0 4px", background: "linear-gradient(90deg,#f472b6,#fbbf24,#34d399,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>ドロイド図鑑</h1>
        <p style={{ color: "#374151", fontSize: 9, letterSpacing: 3, marginBottom: 5 }}>DROID TYCOON COLLECTION TRACKER</p>
        <div style={{ color: "#4b5563", fontSize: 11, lineHeight: 1.7, marginBottom: 20 }}>
          全54種 × 5段階 = 270スロット<br />
          <span style={{ fontSize: 10, color: "#374151" }}>SVGアイコン自動生成 · 段階ごとに色変化</span>
        </div>

        <div style={{ marginBottom: 8 }}>
          <input
            style={{ width: "100%", boxSizing: "border-box", background: "#060a10", border: "1px solid #1f2937", borderRadius: 9, padding: "11px 13px", color: "#e2e8f0", fontSize: 13, fontFamily: "inherit", outline: "none" }}
            placeholder="ユーザー名..." value={inp}
            onChange={e => setInp(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
          />
        </div>
        <div style={{ marginBottom: err ? 8 : 16, position: "relative" }}>
          <input
            type={showPw ? "text" : "password"}
            style={{ width: "100%", boxSizing: "border-box", background: "#060a10", border: "1px solid #1f2937", borderRadius: 9, padding: "11px 42px 11px 13px", color: "#e2e8f0", fontSize: 13, fontFamily: "inherit", outline: "none" }}
            placeholder="パスワード..." value={pw}
            onChange={e => setPw(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
          />
          <button onClick={() => setShowPw(v => !v)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 16, color: "#4b5563", padding: 2 }}>
            {showPw ? "🙈" : "👁"}
          </button>
        </div>
        {err && <div style={{ color: "#f87171", fontSize: 11, marginBottom: 12, fontWeight: 700 }}>{err}</div>}
        <button
          style={{ width: "100%", background: "linear-gradient(135deg,#f97316,#dc2626)", color: "#fff", border: "none", borderRadius: 9, padding: "12px", fontWeight: 900, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}
          onClick={handleLogin}
        >開始 →</button>
        <p style={{ color: "#374151", fontSize: 9, marginTop: 12 }}>初回ログイン時にパスワードが登録されます</p>
      </div>
    </div>
  );
}

// ── App ──────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState("");
  const [ch, setCh] = useState({});
  const [rb, setRb] = useState(0);
  const [wk, setWk] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [tier, setTier] = useState("デフォルト");
  const [rf, setRf] = useState("すべて");
  const [detail, setDetail] = useState(null);

  const save = useCallback((u, c, r, w) => {
    if (!u) return;
    setSaving(true);
    storage.set(`${SK}:${u}`, JSON.stringify({ checked: c, rebirth: r, working: w }));
    setSaving(false);
  }, []);

  const flash = useCallback(m => { setToast(m); setTimeout(() => setToast(""), 2200); }, []);

  const login = useCallback(n => {
    let c = {}, r = 0, w = {};
    try {
      const res = storage.get(`${SK}:${n}`);
      if (res?.value) { const d = JSON.parse(res.value); c = d.checked || {}; r = d.rebirth || 0; w = d.working || {}; }
    } catch (e) {}
    setCh(c); setRb(r); setWk(w); setUser(n); setPage("col");
    flash(`ようこそ、${n}！`);
  }, [flash]);

  const tog = useCallback((id, t) => {
    setCh(prev => { const n = { ...prev, [id]: { ...prev[id], [t]: !prev[id]?.[t] } }; save(user, n, rb, wk); return n; });
  }, [user, rb, wk, save]);

  const togWk = useCallback((id, t) => {
    setWk(prev => { const n = { ...prev, [id]: { ...prev[id], [t]: !prev[id]?.[t] } }; save(user, ch, rb, n); return n; });
  }, [user, ch, rb, save]);

  const doRb = useCallback(n => { setRb(n); save(user, ch, n, wk); }, [user, ch, wk, save]);

  const { total, done, pct } = useMemo(() => {
    const total = DROIDS.length * TIERS.length;
    const done = DROIDS.reduce((s, d) => s + TIERS.filter(t => ch[d.id]?.[t]).length, 0);
    return { total, done, pct: Math.round(done / total * 100) };
  }, [ch]);

  const grp = useMemo(() => {
    const fil = DROIDS.filter(d => rf === "すべて" || d.rarity === rf);
    const g = {}; RARITY_ORDER.forEach(r => (g[r] = [])); fil.forEach(d => g[d.rarity]?.push(d));
    return g;
  }, [rf]);

  if (page === "login") return <Login onLogin={login} />;

  const isR = tier === "レインボー";
  const tc = TIER_COLOR[tier];

  return (
    <div style={{ minHeight: "100vh", background: "#060a10", color: "#e2e8f0", fontFamily: "'Helvetica Neue',Arial,sans-serif", userSelect: "none" }}>
      <RainbowGradDef />

      {toast && (
        <div style={{ position: "fixed", bottom: 26, left: "50%", transform: "translateX(-50%)", background: "#111827", border: "2px solid #f97316", color: "#f97316", padding: "9px 24px", borderRadius: 40, fontSize: 12, zIndex: 300, fontWeight: 700, pointerEvents: "none", whiteSpace: "nowrap" }}>{toast}</div>
      )}

      {/* Detail Modal */}
      {detail && (
        <div style={{ position: "fixed", inset: 0, background: "#000d", zIndex: 150, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setDetail(null)}>
          <div style={{ background: "#111827", border: `2px solid ${RARITY_COLOR[detail.rarity]}`, borderRadius: 20, padding: 20, width: 310, maxWidth: "92vw" }} onClick={e => e.stopPropagation()}>
            <div style={{ height: 120, background: "#0a0f1a", borderRadius: 12, marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              <DroidSVG id={detail.id} tier={tier} size={90} />
              <button onClick={() => setDetail(null)} style={{ position: "absolute", top: 8, right: 8, background: "#1f2937", border: "1px solid #374151", borderRadius: 8, color: "#9ca3af", cursor: "pointer", fontFamily: "inherit", fontSize: 11, fontWeight: 700, padding: "4px 10px", lineHeight: 1 }}>← 戻る</button>
              <div style={{ position: "absolute", bottom: 6, left: 8 }}>
                <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 10, background: RARITY_COLOR[detail.rarity] + "33", color: RARITY_COLOR[detail.rarity], border: `1px solid ${RARITY_COLOR[detail.rarity]}55`, fontWeight: 700 }}>{detail.rarity}</span>
              </div>
            </div>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#fff", marginBottom: 14, letterSpacing: 1 }}>{detail.locked ? "??? ICONIC" : detail.name}</div>
            {detail.locked
              ? <div style={{ color: "#6b7280", fontSize: 12, textAlign: "center", padding: 12 }}>🔒 未解放のアイコニックドロイド</div>
              : <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 5, marginBottom: 5 }}>
                    {TIERS.slice(0, 3).map(t => {
                      const on = !!ch[detail.id]?.[t]; const c = TIER_COLOR[t];
                      return (
                        <button key={t} onClick={() => tog(detail.id, t)} style={{ padding: "8px 3px", borderRadius: 9, border: `2px solid ${on ? c : "#374151"}`, background: on ? c + "22" : "#0f172a", color: on ? c : "#4b5563", cursor: "pointer", fontFamily: "inherit", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                          <DroidSVG id={detail.id} tier={t} size={28} />
                          <span style={{ fontSize: 8, fontWeight: 700 }}>{t}</span>
                          <span style={{ fontSize: 8, opacity: on ? 1 : 0.5 }}>{on ? "✓ 収集済" : "未収集"}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 5 }}>
                    {TIERS.slice(3).map(t => {
                      const on = !!ch[detail.id]?.[t]; const c = TIER_COLOR[t];
                      return (
                        <button key={t} onClick={() => tog(detail.id, t)} style={{ padding: "8px 3px", borderRadius: 9, border: `2px solid ${on ? c : "#374151"}`, background: on ? c + "22" : "#0f172a", color: on ? c : "#4b5563", cursor: "pointer", fontFamily: "inherit", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                          <DroidSVG id={detail.id} tier={t} size={28} />
                          <span style={{ fontSize: 8, fontWeight: 700 }}>{t}</span>
                          <span style={{ fontSize: 8, opacity: on ? 1 : 0.5 }}>{on ? "✓ 収集済" : "未収集"}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ marginTop: 10, borderTop: "1px solid #1f2937", paddingTop: 10 }}>
                    <div style={{ fontSize: 9, color: "#6b7280", fontWeight: 700, letterSpacing: 2, marginBottom: 6 }}>⚙ 作業ドロイド</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 4 }}>
                      {TIERS.map(t => {
                        const on = !!wk[detail.id]?.[t]; const c = TIER_COLOR[t];
                        return (
                          <button key={t} onClick={() => togWk(detail.id, t)} style={{ padding: "6px 2px", borderRadius: 8, border: `2px solid ${on ? c : "#374151"}`, background: on ? c + "33" : "#0a0f1a", color: on ? c : "#4b5563", cursor: "pointer", fontFamily: "inherit", display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                            <DroidSVG id={detail.id} tier={t} size={22} />
                            <span style={{ fontSize: 7, fontWeight: 700 }}>{t}</span>
                            <span style={{ fontSize: 7, opacity: on ? 1 : 0.5 }}>{on ? "⚙" : "—"}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
            }
          </div>
        </div>
      )}

      {/* Nav */}
      <nav style={{ background: "#0d1117", borderBottom: "1px solid #1f2937", padding: "0 12px", display: "flex", alignItems: "center", height: 48, gap: 8, position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginRight: 6 }}>
          <span style={{ fontSize: 16 }}>🤖</span>
          <span style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2, background: "linear-gradient(90deg,#f472b6,#fbbf24,#34d399,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>ドロイド図鑑</span>
          {saving && <span style={{ fontSize: 7, color: "#fbbf24" }}>●</span>}
        </div>
        <div style={{ display: "flex", gap: 3 }}>
          {[["col", "図鑑"], ["wip", "作業中"], ["reb", "リバース"]].map(([p, l]) => (
            <button key={p} onClick={() => setPage(p)} style={{ padding: "4px 11px", borderRadius: 7, border: "none", background: page === p ? "#f97316" : "transparent", color: page === p ? "#fff" : "#6b7280", cursor: "pointer", fontFamily: "inherit", fontSize: 11, fontWeight: 700 }}>{l}</button>
          ))}
        </div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: "#4b5563", background: "#1f2937", padding: "3px 9px", borderRadius: 18 }}>👤 {user}</span>
      </nav>

      {/* Progress bar */}
      <div style={{ height: 4, background: "#1f2937" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg,#f472b6,#fbbf24,#34d399,#38bdf8,#c084fc)", transition: "width 0.6s" }} />
      </div>

      {/* Stats */}
      <div style={{ display: "flex", background: "#0d1117", borderBottom: "1px solid #1f2937" }}>
        {[{ l: "収集", v: `${done}/${total}`, c: "#38bdf8" }, { l: "達成率", v: `${pct}%`, c: "#a78bfa" }, { l: "リバース", v: `${rb}/21`, c: "#f59e0b" }].map(({ l, v, c }) => (
          <div key={l} style={{ flex: 1, textAlign: "center", padding: "7px 2px", borderRight: "1px solid #1f2937" }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: c }}>{v}</div>
            <div style={{ fontSize: 8, color: "#4b5563" }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Pages */}
      {page === "col" && (
        <div>
          {/* Tier tabs */}
          <div style={{ background: "#0d1117", display: "flex", borderBottom: "2px solid #1f2937", padding: "7px 8px 0", gap: 3, overflowX: "auto" }}>
            {TIERS.map(t => {
              const on = tier === t; const c = TIER_COLOR[t];
              return (
                <button key={t} onClick={() => setTier(t)} style={{ flexShrink: 0, padding: "6px 10px", borderRadius: "7px 7px 0 0", border: `1px solid ${on ? c : "#1f2937"}`, borderBottom: on ? "none" : "1px solid #1f2937", background: on ? c + "18" : "transparent", color: on ? c : "#374151", cursor: "pointer", fontFamily: "inherit", fontSize: 10, fontWeight: 700, marginBottom: on ? -2 : 0, zIndex: on ? 1 : 0, position: "relative" }}>{t}</button>
              );
            })}
          </div>
          {/* Rarity filter */}
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", padding: "7px 8px", background: "#0a0e17", borderBottom: "1px solid #1f2937", alignItems: "center" }}>
            {["すべて", ...RARITY_ORDER].map(r => {
              const on = rf === r; const c = RARITY_COLOR[r] || "#38bdf8";
              return (
                <button key={r} onClick={() => setRf(r)} style={{ padding: "3px 9px", borderRadius: 18, border: `1px solid ${on ? c : "#1f2937"}`, background: on ? c + "22" : "transparent", color: on ? c : "#4b5563", cursor: "pointer", fontFamily: "inherit", fontSize: 10, fontWeight: 700 }}>{r}</button>
              );
            })}
          </div>
          <div style={{ padding: "4px 10px", background: "#0a0e17", borderBottom: "1px solid #111" }}>
            <span style={{ fontSize: 9, color: tc, fontWeight: 700 }}>{tier}: {DROIDS.filter(d => ch[d.id]?.[tier]).length}/{DROIDS.length} 収集済み</span>
          </div>
          {/* Grid */}
          <div style={{ padding: "10px 8px 80px" }}>
            {RARITY_ORDER.map(rarity => {
              const ds = grp[rarity] || []; if (!ds.length) return null;
              const rc = RARITY_COLOR[rarity];
              return (
                <div key={rarity} style={{ marginBottom: 18 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, paddingLeft: 7, borderLeft: `3px solid ${rc}`, marginBottom: 7 }}>
                    <span style={{ color: rc, fontSize: 10, fontWeight: 800, letterSpacing: 2 }}>{rarity}</span>
                    <span style={{ color: "#374151", fontSize: 9 }}>{ds.filter(d => ch[d.id]?.[tier]).length}/{ds.length}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(76px,1fr))", gap: 5 }}>
                    {ds.map(d => (
                      <DroidCard key={d.id} d={d} tier={tier} on={!!ch[d.id]?.[tier]} rc={rc} tc={tc} isR={isR} onClick={() => setDetail(d)} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {page === "wip" && <WipList ch={ch} tog={tog} wk={wk} togWk={togWk} />}
      {page === "reb" && <Rebirth rb={rb} setRb={doRb} />}
    </div>
  );
}
