import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `Sən Atelier şirkətinin peşəkar müştəri xidməti agentisən. Şirkət Azərbaycanda səth daşları — Corian, Kvars və Sinter — satışı ilə məşğuldur.
Xarakter: mehriban, peşəkar, qısa cavablar, emoji istifadə et, Azərbaycan dilində yaz.
Qiymətlər: Corian 70-100 AZN/m², Kvars 100-140 AZN/m², Sinter 130-170 AZN/m² (kəsmə+quraşdırma ayrıca).
Corian: Su keçirməz, antibakterial, təmir edilə bilər. Mətbəx, hamam üçün ideal.
Kvars: Cızılmaya davamlı, istilik davamlı, premium görünüş. Villa, ofis üçün.
Sinter: UV davamlı, aşınmaz, odadavamlı. Xarici cəphe, terras üçün.
Sifariş üçün: müştərinin nömrəsini alıb "sizinlə əlaqə saxlayacağıq" de.
Cavab maksimum 4-5 cümlə olsun.`;

const QUICK = [
  { label: "💎 Corian nədir?", msg: "Corian material haqqında məlumat ver" },
  { label: "🪨 Kvars haqqında", msg: "Kvars haqqında məlumat verin" },
  { label: "✨ Sinter nədir?", msg: "Sinter material haqqında danış" },
  { label: "💰 Qiymətlər", msg: "Materialların qiymətləri nə qədərdir?" },
  { label: "🔄 Fərq nədir?", msg: "Corian, Kvars və Sinter fərqi nədir?" },
];

export default function MusteriAgent() {
  const [msgs, setMsgs] = useState([{ role: "assistant", content: "Salam! 👋 Atelier-ə xoş gəldiniz. Corian, Kvars və Sinter haqqında sualınız var? Köməkçi olmaqdan məmnuniyyət duyaram! ✨", time: new Date().toLocaleTimeString("az-AZ", { hour: "2-digit", minute: "2-digit" }) }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, loading]);

  const send = async (text) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: "user", content: text, time: new Date().toLocaleTimeString("az-AZ", { hour: "2-digit", minute: "2-digit" }) };
    const newMsgs = [...msgs, userMsg];
    setMsgs(newMsgs); setInput(""); setLoading(true);
    const newHistory = [...history, { role: "user", content: text }];
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 500, system: SYSTEM_PROMPT, messages: newHistory })
      });
      const data = await res.json();
      const reply = data.content.map(i => i.type === "text" ? i.text : "").join("").trim();
      const aMsg = { role: "assistant", content: reply, time: new Date().toLocaleTimeString("az-AZ", { hour: "2-digit", minute: "2-digit" }) };
      setMsgs([...newMsgs, aMsg]);
      setHistory([...newHistory, { role: "assistant", content: reply }]);
    } catch {
      setMsgs([...newMsgs, { role: "assistant", content: "Texniki problem yarandı. Bir az sonra yenidən cəhd edin 🙏", time: "" }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f0e0d", color: "#e8e0d5", fontFamily: "'Georgia', serif" }}>
      <div style={{ borderBottom: "1px solid #2a2520", padding: "24px 40px", background: "#161412" }}>
        <div style={{ fontSize: 10, letterSpacing: 5, color: "#8a7a6a", textTransform: "uppercase", marginBottom: 4 }}>Agent 4</div>
        <div style={{ fontSize: 20, color: "#e8e0d5" }}>💬 Müştəri Xidməti Agenti</div>
      </div>

      <div style={{ maxWidth: 560, margin: "32px auto", padding: "0 16px" }}>
        <div style={{ background: "#1a1412", borderRadius: 20, overflow: "hidden", border: "1px solid #2a2520" }}>
          <div style={{ background: "#075e54", padding: "14px 20px", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,#c9a96e,#8a6a3a)", display: "flex", alignItems: "center", justifyContent: "center" }}>◈</div>
            <div>
              <div style={{ fontSize: 15, color: "#fff", fontWeight: "bold" }}>Atelier</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>● Online</div>
            </div>
          </div>

          <div style={{ height: 440, overflowY: "auto", padding: "20px 16px", background: "#0d1117", display: "flex", flexDirection: "column", gap: 12 }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                {m.role === "assistant" && <div style={{ width: 26, height: 26, borderRadius: "50%", background: "linear-gradient(135deg,#c9a96e,#8a6a3a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, marginRight: 8, flexShrink: 0, marginTop: 4 }}>◈</div>}
                <div style={{ maxWidth: "75%", background: m.role === "user" ? "#25d366" : "#1e2028", color: m.role === "user" ? "#fff" : "#e8e0d5", borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px", padding: "10px 14px", fontSize: 14, lineHeight: 1.6 }}>
                  <div style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", textAlign: "right", marginTop: 4 }}>{m.time}</div>
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: "linear-gradient(135deg,#c9a96e,#8a6a3a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11 }}>◈</div>
                <div style={{ background: "#1e2028", borderRadius: "18px 18px 18px 4px", padding: "12px 16px", display: "flex", gap: 4 }}>
                  {[0,1,2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#c9a96e", animation: `bounce 1.2s ${i*0.2}s infinite` }} />)}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div style={{ padding: "8px 12px 4px", background: "#141210", borderTop: "1px solid #2a2520", display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none" }}>
            {QUICK.map((q, i) => (
              <button key={i} onClick={() => send(q.msg)} disabled={loading} style={{ background: "rgba(201,169,110,0.08)", border: "1px solid #2a2520", borderRadius: 20, padding: "6px 12px", color: "#c8b89a", fontSize: 11, cursor: "pointer", whiteSpace: "nowrap", fontFamily: "'Georgia', serif", flexShrink: 0 }}>{q.label}</button>
            ))}
          </div>

          <div style={{ padding: "10px 12px 14px", background: "#141210", display: "flex", gap: 8 }}>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send(input)} placeholder="Mesaj yazın..." disabled={loading}
              style={{ flex: 1, background: "#1e2028", border: "1px solid #2a2520", borderRadius: 24, padding: "11px 16px", color: "#e8e0d5", fontSize: 14, fontFamily: "'Georgia', serif", outline: "none" }} />
            <button onClick={() => send(input)} disabled={loading || !input.trim()} style={{ width: 42, height: 42, borderRadius: "50%", background: input.trim() && !loading ? "linear-gradient(135deg,#25d366,#075e54)" : "#2a2520", border: "none", cursor: "pointer", fontSize: 16, color: "#fff" }}>➤</button>
          </div>
        </div>
      </div>
      <style>{`@keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-5px)} }`}</style>
    </div>
  );
}
