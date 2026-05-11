"use client";
import { useEffect, useState } from "react";

export default function ShowCardBoard({ onWager, compact = false }) {
  const [data,setData] = useState({ byShow: {}, cards: [] });
  const [active,setActive] = useState("Raw");
  const [loading,setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/show-cards", { cache: "no-store" }).then(r=>r.json()).catch(()=>({ byShow:{}, cards:[] }));
    setData(res);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const tabs = ["Raw","SmackDown","PLE","NXT","Other"];
  const cards = (data.byShow?.[active] || []).slice(0, compact ? 4 : 12);

  return (
    <section className="live-panel">
      <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}>
        <div>
          <strong><span className="status-dot"></span>Upcoming Show Card</strong>
          <div className="small">Preview/card items pulled from live news sources for betting and planning.</div>
        </div>
        <button style={{maxWidth:180}} onClick={load}>{loading ? "Loading..." : "Refresh Card"}</button>
      </div>

      <div className="menu-row" style={{marginTop:10}}>
        {tabs.map(t => (
          <button key={t} className={active===t ? "gold" : ""} onClick={() => setActive(t)}>
            {t} ({data.byShow?.[t]?.length || 0})
          </button>
        ))}
      </div>

      <section className="show-card-board">
        {cards.length === 0 && <div className="show-card-match"><strong>No card items found yet</strong><p className="small">Check closer to showtime or use source links on the News page.</p></div>}
        {cards.map(card => (
          <div className="show-card-match" key={card.id}>
            <div className="match-main">
              <div>
                <div className="kicker">{card.show} · {card.card_type}</div>
                <div className="match-vs">{card.participants?.length >= 2 ? `${card.participants[0]} vs ${card.participants[1]}` : card.headline}</div>
                {card.participants?.length >= 2 && <p className="small">{card.headline}</p>}
                <div className="match-meta">
                  <span className="source-pill">{card.source}</span>
                  <span className="source-pill">Confidence {card.confidence}%</span>
                  {card.pubDate && <span className="source-pill">{card.pubDate}</span>}
                </div>
                <div className="card-confidence"><span style={{width:`${card.confidence}%`}}></span></div>
              </div>
              <div>
                {card.link && <a className="badge" href={card.link} target="_blank">Open Source</a>}
              </div>
            </div>

            {!compact && (
              <div className="bet-buttons">
                {(card.markets || []).map((m, idx) => (
                  <div className="card" key={idx}>
                    <strong>{m.type}</strong>
                    <p className="small">{m.picks.join(" / ")}</p>
                    <span className="badge">{m.multiplier}x</span>
                    {onWager && <button style={{marginTop:10}} onClick={() => onWager(card, m)}>Create Bet</button>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>
    </section>
  );
}