import { useState, useCallback } from "react";

const STATUS_CONFIG = {
  "Gözləyir":     { color: "#8a7a6a", bg: "rgba(138,122,106,0.12)", icon: "◷" },
  "İstehsalatda": { color: "#c9a96e", bg: "rgba(201,169,110,0.12)", icon: "⚙" },
  "Hazırdır":     { color: "#6ab87a", bg: "rgba(106,184,122,0.12)", icon: "✓" },
  "Çatdırıldı":   { color: "#6a9ec9", bg: "rgba(106,158,201,0.12)", icon: "✦" },
  "Ləğv edildi":  { color: "#c96e6e", bg: "rgba(201,110,110,0.12)", icon: "✕" },
};
const ALL_STATUSES = Object.keys(STATUS_CONFIG);

const SAMPLE_CSV = `Sifariş №,Müştəri,Telefon,Material,Miqdar (m²),Tarix,Status
AT-1021,Anar Hüseynov,+994501234567,Corian,24,2025-01-06,Çatdırıldı
AT-1022,Leyla Məmmədova,+994552345678,Kvars,18,2025-01-07,İstehsalatda
AT-1023,Nigar Əliyeva,+994703456789,Sinter,30,2025-01-08,Gözləyir
AT-1024,Rauf Quliyev,+994504567890,Corian,12,2025-01-09,Hazırdır
AT-1025,Samirə Nəsirov,+994555678901,Kvars,22,2025-01-10,İstehsalatda
AT-1026,Elnur Babayev,+994706789012,Corian,8,2025-01-10,Gözləyir
AT-1027,Günel Əhmədova,+994507890123,Sinter,15,2025-01-11,Ləğv edildi`;

function parseCSV(text) {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim());
  return lines.slice(1).map((line, idx) => {
    const values = line.split(",").map(v => v.trim());
    const row = { _id: idx };
    headers.forEach((h, i) => row[h] = values[i]);
    return row;
  });
}

export default function SifarisAgent() {
  const [orders, setOrders] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [filter, setFilter] = useState("Hamısı");
  const [whatsapp, setWhatsapp] = useState(null);
  const [loadingWA, setLoadingWA] = useState(null);
  const [search, setSearch] = useState("");

  const handleFile = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = (e) => { setOrders(parseCSV(e.target.result)); };
    reader.readAsText(file);
  }, []);

  const changeStatus = async (order, newStatus) => {
    setOrders(prev => prev.map(o => o._id === order._id ? { ...o, "Status": newStatus } : o));
    setLoadingWA(order._id);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 500,
          messages: [{ role: "user", content: `Atelier şirkəti adından müştəriyə WhatsApp mesajı yaz. Qısa, mehriban, emoji ilə. Azərbaycan dilində. Müştəri: ${order["Müştəri"]}, Sifariş: ${order["Sifariş №"]}, ${order["Material"]} ${order["Miqdar (m²)"]}m², Yeni status: ${newStatus}. Yalnız mesajı yaz.` }]
        })
      });
      const data = await response.json();
      const msg = data.content.map(i => i.text || "").join("").trim();
      setWhatsapp({ order: { ...order, "Status": newStatus }, msg });
    } catch { setWhatsapp({ order, msg: "Mesaj hazırlanarkən xəta baş verdi." }); }
    setLoadingWA(null);
  };

  const counts = orders ? ALL_STATUSES.reduce((a, s) => { a[s] = orders.filter(o => o["Status"] === s).length; return a; }, {}) : {};
  const filtered = orders?.filter(o => {
    const mf = filter === "Hamısı" || o["Status"] === filter;
    const ms = !search || o["Müştəri"]?.toLowerCase().includes(search.toLowerCase()) || o["Sifariş №"]?.toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  return (
    <div style={{ minHeight: "100vh", background: "#0f0e0d", color: "#e8e0d5", fontFamily: "'Georgia', serif" }}>
      <div style={{ borderBottom: "1px solid #2a2520", padding: "24px 40px", background: "#161412", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: 5, color: "#8a7a6a", textTransform: "uppercase", marginBottom: 4 }}>Agent 2</div>
          <div style={{ fontSize: 20, color: "#e8e0d5" }}>⚙ Sifariş İzləmə Agenti</div>
        </div>
        {orders && <button onClick={() => setOrders(null)} style={{ background: "transparent", border: "1px solid #2a2520", color: "#5a4a3a", cursor: "pointer", padding: "8px 16px", borderRadius: 8, fontSize: 12 }}>← Yeni Yüklə</button>}
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "36px 32px" }}>
        {!orders && (
          <div>
            <div onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
              onClick={() => document.getElementById("sFile").click()}
              style={{ border: `2px dashed ${dragOver ? "#c9a96e" : "#2a2520"}`, borderRadius: 16, padding: "64px 40px", textAlign: "center", cursor: "pointer", background: "rgba(255,255,255,0.02)" }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>📋</div>
              <div style={{ fontSize: 16, color: "#c9a96e" }}>Sifariş faylını yükləyin</div>
              <input id="sFile" type="file" accept=".csv" style={{ display: "none" }} onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
            </div>
            <div style={{ textAlign: "center", margin: "20px 0", color: "#3a3028" }}>— və ya —</div>
            <button onClick={() => setOrders(parseCSV(SAMPLE_CSV))} style={{ width: "100%", padding: "14px", background: "transparent", border: "1px solid #2a2520", borderRadius: 12, color: "#8a7a6a", fontSize: 14, cursor: "pointer" }}>Demo məlumatları</button>
          </div>
        )}

        {orders && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10, marginBottom: 24 }}>
              {ALL_STATUSES.map(s => (
                <div key={s} onClick={() => setFilter(filter === s ? "Hamısı" : s)}
                  style={{ background: filter === s ? STATUS_CONFIG[s].bg : "rgba(255,255,255,0.02)", border: `1px solid ${filter === s ? STATUS_CONFIG[s].color : "#2a2520"}`, borderRadius: 12, padding: "14px 10px", cursor: "pointer", textAlign: "center" }}>
                  <div style={{ fontSize: 18, color: STATUS_CONFIG[s].color }}>{STATUS_CONFIG[s].icon}</div>
                  <div style={{ fontSize: 20, color: STATUS_CONFIG[s].color, margin: "4px 0" }}>{counts[s] || 0}</div>
                  <div style={{ fontSize: 10, color: "#8a7a6a" }}>{s}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Axtar..." style={{ flex: 1, background: "rgba(255,255,255,0.03)", border: "1px solid #2a2520", borderRadius: 10, padding: "10px 14px", color: "#e8e0d5", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none" }} />
              <button onClick={() => setFilter("Hamısı")} style={{ background: filter === "Hamısı" ? "rgba(201,169,110,0.15)" : "transparent", border: `1px solid ${filter === "Hamısı" ? "#c9a96e" : "#2a2520"}`, borderRadius: 10, padding: "10px 16px", color: filter === "Hamısı" ? "#c9a96e" : "#8a7a6a", cursor: "pointer", fontSize: 13 }}>Hamısı</button>
            </div>

            <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid #2a2520" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead><tr style={{ background: "#161412" }}>
                  {["Sifariş №","Müştəri","Material","m²","Tarix","Status","Əməliyyat"].map(h => (
                    <th key={h} style={{ padding: "12px 14px", textAlign: "left", color: "#8a7a6a", fontWeight: "normal", borderBottom: "1px solid #2a2520", fontSize: 11, textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>{filtered?.map((o, i) => {
                  const sc = STATUS_CONFIG[o["Status"]] || STATUS_CONFIG["Gözləyir"];
                  return (
                    <tr key={o._id} style={{ background: i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent" }}>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #1a1715", color: "#c9a96e", fontWeight: "bold" }}>{o["Sifariş №"]}</td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #1a1715", color: "#e8e0d5" }}>{o["Müştəri"]}</td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #1a1715", color: "#c8b89a" }}>{o["Material"]}</td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #1a1715", color: "#c8b89a" }}>{o["Miqdar (m²)"]}</td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #1a1715", color: "#5a4a3a" }}>{o["Tarix"]}</td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #1a1715" }}>
                        <span style={{ background: sc.bg, color: sc.color, borderRadius: 20, padding: "4px 10px", fontSize: 11 }}>{sc.icon} {o["Status"]}</span>
                      </td>
                      <td style={{ padding: "12px 14px", borderBottom: "1px solid #1a1715" }}>
                        <select value={o["Status"]} disabled={loadingWA === o._id} onChange={e => changeStatus(o, e.target.value)}
                          style={{ background: "#1a1715", border: "1px solid #2a2520", borderRadius: 8, color: sc.color, padding: "5px 8px", fontSize: 11, fontFamily: "'Georgia', serif", cursor: "pointer" }}>
                          {ALL_STATUSES.map(s => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {whatsapp && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 24 }}>
          <div style={{ background: "#161412", border: "1px solid #2a2520", borderRadius: 20, padding: 32, maxWidth: 480, width: "100%" }}>
            <div style={{ fontSize: 11, color: "#8a7a6a", letterSpacing: 3, textTransform: "uppercase", marginBottom: 8 }}>WhatsApp Mesajı</div>
            <div style={{ fontSize: 18, color: "#e8e0d5", marginBottom: 20 }}>{whatsapp.order["Müştəri"]}</div>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid #2a2520", borderRadius: 12, padding: 16, marginBottom: 20, fontSize: 14, color: "#c8b89a", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{whatsapp.msg}</div>
            <div style={{ display: "flex", gap: 10 }}>
              <a href={`https://wa.me/${whatsapp.order["Telefon"]?.replace(/\D/g,"")}?text=${encodeURIComponent(whatsapp.msg)}`} target="_blank" rel="noopener noreferrer"
                style={{ flex: 1, padding: "13px", background: "linear-gradient(135deg,#25d366,#128c7e)", border: "none", borderRadius: 12, color: "#fff", fontSize: 14, textAlign: "center", textDecoration: "none", display: "block" }}>
                💬 WhatsApp-da Aç
              </a>
              <button onClick={() => setWhatsapp(null)} style={{ padding: "13px 18px", background: "transparent", border: "1px solid #2a2520", borderRadius: 12, color: "#8a7a6a", cursor: "pointer" }}>Bağla</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
