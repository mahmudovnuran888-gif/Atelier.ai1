import { useState, useCallback } from "react";

const SAMPLE_CSV = `Material,Marka,Rəng,Qalıq (m²),Minimum Hədd (m²),Qiymət (AZN/m²)
Corian,DuPont,Arktik Ağ,145,50,80
Corian,DuPont,Qum Bej,38,50,80
Kvars,Silestone,Beyaz Platino,210,60,120
Kvars,Caesarstone,Vanilla Noir,18,60,120
Sinter,Lapitec,Bianco Puro,175,40,150
Sinter,Dekton,Kreta,22,40,150`;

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

function getStatus(item) {
  const q = parseFloat(item["Qalıq (m²)"]); const m = parseFloat(item["Minimum Hədd (m²)"]);
  if (q <= 0) return { label: "Bitmişdir", color: "#c96e6e", level: 0 };
  if (q < m * 0.5) return { label: "Kritik", color: "#c96e6e", level: 1 };
  if (q < m) return { label: "Az Qalıb", color: "#c9a96e", level: 2 };
  return { label: "Normal", color: "#6ab87a", level: 3 };
}

export default function AnbarAgent() {
  const [items, setItems] = useState(null);
  const [aiAdvice, setAiAdvice] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [filter, setFilter] = useState("Hamısı");

  const handleFile = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = (e) => setItems(parseCSV(e.target.result));
    reader.readAsText(file);
  }, []);

  const getAiAdvice = async () => {
    setLoadingAi(true); setAiAdvice(null);
    const critical = items.filter(i => getStatus(i).level <= 2);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 1000,
          system: "Sən Atelier anbar meneceri agentisən. Həmişə yalnız JSON cavab ver.",
          messages: [{ role: "user", content: `Anbar analizi. JSON cavab ver:\nKritik: ${JSON.stringify(critical)}\nBütün: ${JSON.stringify(items)}\n\n{"xulase":"<2 cümlə>","acil_sifarisler":[{"material":"<>","marka":"<>","renk":"<>","oz_m2":<>,"sebeb":"<>"}],"tovsiye":"<1 tövsiyə>","risk":"<risk>"}` }]
        })
      });
      const data = await res.json();
      const txt = data.content.map(i => i.text || "").join("");
      const match = txt.match(/\{[\s\S]*\}/);
      if (match) setAiAdvice(JSON.parse(match[0]));
    } catch { setAiAdvice({ error: true }); }
    setLoadingAi(false);
  };

  const criticalCount = items?.filter(i => getStatus(i).level <= 1).length || 0;
  const totalValue = items?.reduce((s, i) => s + parseFloat(i["Qalıq (m²)"]) * parseFloat(i["Qiymət (AZN/m²)"]), 0) || 0;
  const filtered = items?.filter(i => {
    if (filter === "Hamısı") return true;
    if (filter === "Kritik") return getStatus(i).level <= 1;
    return i["Material"] === filter;
  });

  return (
    <div style={{ minHeight: "100vh", background: "#0f0e0d", color: "#e8e0d5", fontFamily: "'Georgia', serif" }}>
      <div style={{ borderBottom: "1px solid #2a2520", padding: "24px 40px", background: "#161412", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: 5, color: "#8a7a6a", textTransform: "uppercase", marginBottom: 4 }}>Agent 3</div>
          <div style={{ fontSize: 20, color: "#e8e0d5" }}>🏭 Anbar İzləmə Agenti</div>
        </div>
        {items && <button onClick={() => { setItems(null); setAiAdvice(null); }} style={{ background: "transparent", border: "1px solid #2a2520", color: "#5a4a3a", cursor: "pointer", padding: "8px 16px", borderRadius: 8, fontSize: 12 }}>← Yeni Yüklə</button>}
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "36px 32px" }}>
        {!items && (
          <div>
            <div onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
              onClick={() => document.getElementById("aFile").click()}
              style={{ border: `2px dashed ${dragOver ? "#c9a96e" : "#2a2520"}`, borderRadius: 16, padding: "64px 40px", textAlign: "center", cursor: "pointer", background: "rgba(255,255,255,0.02)" }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>🏭</div>
              <div style={{ fontSize: 16, color: "#c9a96e" }}>Anbar faylını yükləyin</div>
              <input id="aFile" type="file" accept=".csv" style={{ display: "none" }} onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
            </div>
            <div style={{ textAlign: "center", margin: "20px 0", color: "#3a3028" }}>— və ya —</div>
            <button onClick={() => setItems(parseCSV(SAMPLE_CSV))} style={{ width: "100%", padding: "14px", background: "transparent", border: "1px solid #2a2520", borderRadius: 12, color: "#8a7a6a", fontSize: 14, cursor: "pointer" }}>Demo məlumatları</button>
          </div>
        )}

        {items && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 24 }}>
              {[
                { label: "Anbar Dəyəri", value: `${totalValue.toLocaleString()} ₼`, color: "#c9a96e" },
                { label: "Kritik Stok", value: criticalCount, color: criticalCount > 0 ? "#c96e6e" : "#6ab87a" },
                { label: "Ümumi Material", value: items.length, color: "#6a9ec9" },
              ].map((k, i) => (
                <div key={i} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #2a2520", borderRadius: 14, padding: "20px 16px" }}>
                  <div style={{ fontSize: 11, color: "#8a7a6a", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>{k.label}</div>
                  <div style={{ fontSize: 24, color: k.color }}>{k.value}</div>
                </div>
              ))}
            </div>

            {!aiAdvice && (
              <button onClick={getAiAdvice} disabled={loadingAi} style={{ width: "100%", padding: "16px", marginBottom: 20, background: criticalCount > 0 ? "linear-gradient(135deg,#c96e6e,#8a3a3a)" : "linear-gradient(135deg,#c9a96e,#8a6a3a)", border: "none", borderRadius: 12, color: "#fff", fontSize: 14, cursor: "pointer", fontFamily: "'Georgia', serif", opacity: loadingAi ? 0.7 : 1 }}>
                {loadingAi ? "Analiz edilir..." : criticalCount > 0 ? `⚠ ${criticalCount} kritik — AI Analiz Et` : "✦ AI Anbar Analizi"}
              </button>
            )}

            {aiAdvice && !aiAdvice.error && (
              <div style={{ background: "rgba(201,169,110,0.06)", border: "1px solid rgba(201,169,110,0.2)", borderRadius: 14, padding: "24px", marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                  <div style={{ fontSize: 11, color: "#c9a96e", letterSpacing: 3, textTransform: "uppercase" }}>Agent Analizi</div>
                  <button onClick={() => setAiAdvice(null)} style={{ background: "transparent", border: "none", color: "#5a4a3a", cursor: "pointer", fontSize: 18 }}>×</button>
                </div>
                <div style={{ fontSize: 14, color: "#c8b89a", lineHeight: 1.8, marginBottom: 16 }}>{aiAdvice.xulase}</div>
                {aiAdvice.acil_sifarisler?.map((s, i) => (
                  <div key={i} style={{ background: "rgba(201,110,110,0.08)", border: "1px solid rgba(201,110,110,0.15)", borderRadius: 10, padding: "12px 16px", marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ color: "#e8e0d5", fontSize: 14 }}>{s.material} — {s.marka} {s.renk}</div>
                      <div style={{ fontSize: 12, color: "#8a7a6a", marginTop: 3 }}>{s.sebeb}</div>
                    </div>
                    <div style={{ color: "#c96e6e", fontSize: 15, fontWeight: "bold" }}>+{s.oz_m2} m²</div>
                  </div>
                ))}
                <div style={{ borderTop: "1px solid rgba(201,169,110,0.15)", paddingTop: 14, marginTop: 14, fontSize: 13, color: "#c9a96e" }}>💡 {aiAdvice.tovsiye}</div>
              </div>
            )}

            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              {["Hamısı","Corian","Kvars","Sinter","Kritik"].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{ background: filter === f ? "rgba(201,169,110,0.15)" : "transparent", border: `1px solid ${filter === f ? "#c9a96e" : "#2a2520"}`, borderRadius: 20, padding: "7px 16px", color: filter === f ? "#c9a96e" : "#8a7a6a", cursor: "pointer", fontSize: 12 }}>{f}</button>
              ))}
            </div>

            <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid #2a2520" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead><tr style={{ background: "#161412" }}>
                  {["Material","Marka","Rəng","Qalıq","Minimum","Vəziyyət","Dəyər"].map(h => (
                    <th key={h} style={{ padding: "11px 14px", textAlign: "left", color: "#8a7a6a", fontWeight: "normal", borderBottom: "1px solid #2a2520", fontSize: 11, textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>{filtered?.map((item, i) => {
                  const sc = getStatus(item);
                  const deger = parseFloat(item["Qalıq (m²)"]) * parseFloat(item["Qiymət (AZN/m²)"]);
                  return (
                    <tr key={item._id} style={{ background: i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent" }}>
                      <td style={{ padding: "11px 14px", borderBottom: "1px solid #1a1715", color: "#c9a96e", fontWeight: "bold" }}>{item["Material"]}</td>
                      <td style={{ padding: "11px 14px", borderBottom: "1px solid #1a1715", color: "#c8b89a" }}>{item["Marka"]}</td>
                      <td style={{ padding: "11px 14px", borderBottom: "1px solid #1a1715", color: "#c8b89a" }}>{item["Rəng"]}</td>
                      <td style={{ padding: "11px 14px", borderBottom: "1px solid #1a1715", color: sc.color, fontWeight: "bold" }}>{item["Qalıq (m²)"]} m²</td>
                      <td style={{ padding: "11px 14px", borderBottom: "1px solid #1a1715", color: "#5a4a3a" }}>{item["Minimum Hədd (m²)"]} m²</td>
                      <td style={{ padding: "11px 14px", borderBottom: "1px solid #1a1715" }}>
                        <span style={{ background: `${sc.color}22`, color: sc.color, borderRadius: 20, padding: "3px 10px", fontSize: 11 }}>{sc.label}</span>
                      </td>
                      <td style={{ padding: "11px 14px", borderBottom: "1px solid #1a1715", color: "#c8b89a" }}>{deger.toLocaleString()} ₼</td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
