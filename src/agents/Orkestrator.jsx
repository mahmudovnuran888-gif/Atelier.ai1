import { useState } from "react";

const SAMPLE_SATIS = `Tarix,Müştəri,Material,Miqdar (m²),Məbləğ (AZN)
2025-01-06,Anar Hüseynov,Corian,24,1920
2025-01-06,Leyla Məmmədova,Kvars,18,2160
2025-01-07,Nigar Əliyeva,Sinter,30,4500
2025-01-07,Rauf Quliyev,Corian,12,960
2025-01-08,Samirə Nəsirov,Kvars,22,2640
2025-01-09,Tural İsmayılov,Kvars,35,4200
2025-01-10,Fərid Hüseynli,Corian,20,1600
2025-01-10,Aytən Rəsulova,Sinter,10,1500`;

const STATUS_COLORS = { "Gözləyir":"#8a7a6a","İstehsalatda":"#c9a96e","Hazırdır":"#6ab87a","Çatdırıldı":"#6a9ec9","Ləğv edildi":"#c96e6e" };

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

const SAMPLE_ORDERS = parseCSV(`Sifariş №,Müştəri,Telefon,Material,Miqdar (m²),Tarix,Status
AT-1021,Anar Hüseynov,+994501234567,Corian,24,2025-01-06,Çatdırıldı
AT-1022,Leyla Məmmədova,+994552345678,Kvars,18,2025-01-07,İstehsalatda
AT-1023,Nigar Əliyeva,+994703456789,Sinter,30,2025-01-08,Gözləyir
AT-1024,Rauf Quliyev,+994504567890,Corian,12,2025-01-09,Hazırdır
AT-1025,Samirə Nəsirov,+994555678901,Kvars,22,2025-01-10,İstehsalatda`);

const SAMPLE_ANBAR = parseCSV(`Material,Marka,Rəng,Qalıq (m²),Minimum Hədd (m²),Qiymət (AZN/m²)
Corian,DuPont,Arktik Ağ,145,50,80
Corian,DuPont,Qum Bej,38,50,80
Kvars,Silestone,Beyaz Platino,210,60,120
Kvars,Caesarstone,Vanilla Noir,18,60,120
Sinter,Lapitec,Bianco Puro,175,40,150
Sinter,Dekton,Kreta,22,40,150`);

function getStockStatus(item) {
  const q = parseFloat(item["Qalıq (m²)"]); const m = parseFloat(item["Minimum Hədd (m²)"]);
  if (q < m * 0.5) return { label: "Kritik", color: "#c96e6e", level: 1 };
  if (q < m) return { label: "Az Qalıb", color: "#c9a96e", level: 2 };
  return { label: "Normal", color: "#6ab87a", level: 3 };
}

export default function Orkestrator() {
  const satis = parseCSV(SAMPLE_SATIS);
  const orders = SAMPLE_ORDERS;
  const anbar = SAMPLE_ANBAR;
  const [briefing, setBriefing] = useState(null);
  const [loadingBriefing, setLoadingBriefing] = useState(false);

  const totalSatis = satis.reduce((s, r) => s + parseFloat(r["Məbləğ (AZN)"]), 0);
  const aktifOrders = orders.filter(o => !["Çatdırıldı","Ləğv edildi"].includes(o["Status"])).length;
  const kritikAnbar = anbar.filter(i => getStockStatus(i).level <= 1);
  const anbarDeger = anbar.reduce((s, i) => s + parseFloat(i["Qalıq (m²)"]) * parseFloat(i["Qiymət (AZN/m²)"]), 0);
  const materialSatis = ["Corian","Kvars","Sinter"].map(m => ({ m, total: satis.filter(r => r["Material"] === m).reduce((s, r) => s + parseFloat(r["Məbləğ (AZN)"]), 0) }));
  const statusCounts = Object.entries(orders.reduce((a, o) => { a[o["Status"]] = (a[o["Status"]] || 0) + 1; return a; }, {}));

  const getDailyBriefing = async () => {
    setLoadingBriefing(true); setBriefing(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 1000,
          system: "Sən Atelier şirkətinin baş icraçı köməkçisi agentisən. Şirkət Azərbaycanda səth daşları (Corian, Kvars, Sinter) satışı ilə məşğuldur. CEO üçün qısa, enerjili Azərbaycan dilində briffing hazırla. Həmişə yalnız təmiz JSON cavab ver, heç bir əlavə mətn olmadan.",
          messages: [{ role: "user", content: `CEO üçün səhər briffinqi hazırla:\nHəftəlik satış: ${totalSatis.toLocaleString()} AZN (${satis.length} sifariş)\nMateriallar: ${materialSatis.map(m=>m.m+'='+m.total+' AZN').join(', ')}\nSifarişlər: ${statusCounts.map(([s,c])=>s+':'+c).join(', ')}\nKritik anbar: ${kritikAnbar.length > 0 ? kritikAnbar.map(i=>i["Material"]+' '+i["Rəng"]).join(', ') : 'Yoxdur'}\nAnbar dəyəri: ${anbarDeger.toLocaleString()} AZN\n\nYalnız bu JSON formatında cavab ver: {"salam":"...","gunun_ozeti":"...","acil":[{"baslig":"...","izah":"...","novbet":"yüksək"}],"imkan":"...","motivasiya":"..."}` }]
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const raw = data.content.map(i => i.type === "text" ? i.text : "").join("").trim();
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("JSON tapılmadı");
      setBriefing(JSON.parse(match[0]));
    } catch (err) { setBriefing({ error: true, msg: err.message }); }
    setLoadingBriefing(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f0e0d", color: "#e8e0d5", fontFamily: "'Georgia', serif" }}>
      <div style={{ borderBottom: "1px solid #2a2520", padding: "24px 40px", background: "#161412" }}>
        <div style={{ fontSize: 10, letterSpacing: 5, color: "#8a7a6a", textTransform: "uppercase", marginBottom: 4 }}>Orkestrator</div>
        <div style={{ fontSize: 20, color: "#e8e0d5" }}>✦ Ana Panel — CEO Görünüşü</div>
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "36px 32px" }}>
        {/* KPIs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
          {[
            { label: "Həftəlik Satış", value: `${totalSatis.toLocaleString()} ₼`, color: "#c9a96e" },
            { label: "Aktiv Sifariş", value: aktifOrders, color: "#6ab87a" },
            { label: "Anbar Dəyəri", value: `${anbarDeger.toLocaleString()} ₼`, color: "#6a9ec9" },
            { label: "Kritik Stok", value: kritikAnbar.length, color: kritikAnbar.length > 0 ? "#c96e6e" : "#6ab87a" },
          ].map((k, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #2a2520", borderRadius: 14, padding: "20px 16px" }}>
              <div style={{ fontSize: 10, color: "#8a7a6a", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>{k.label}</div>
              <div style={{ fontSize: 26, color: k.color }}>{k.value}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #2a2520", borderRadius: 14, padding: "22px" }}>
            <div style={{ fontSize: 10, color: "#8a7a6a", letterSpacing: 3, textTransform: "uppercase", marginBottom: 16 }}>Material Satışı</div>
            {materialSatis.map((m, i) => {
              const pct = totalSatis > 0 ? (m.total / totalSatis) * 100 : 0;
              return (
                <div key={i} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ color: "#c8b89a", fontSize: 13 }}>{m.m}</span>
                    <span style={{ color: "#c9a96e", fontSize: 13 }}>{m.total.toLocaleString()} ₼</span>
                  </div>
                  <div style={{ background: "#1a1715", borderRadius: 3, height: 5 }}>
                    <div style={{ height: "100%", borderRadius: 3, background: ["#c9a96e","#8a6a3a","#6a4a2a"][i], width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #2a2520", borderRadius: 14, padding: "22px" }}>
            <div style={{ fontSize: 10, color: "#8a7a6a", letterSpacing: 3, textTransform: "uppercase", marginBottom: 16 }}>Sifariş Statusları</div>
            {statusCounts.map(([s, c], i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontSize: 13, color: STATUS_COLORS[s] || "#8a7a6a" }}>● {s}</span>
                <span style={{ background: "rgba(255,255,255,0.05)", borderRadius: 20, padding: "2px 10px", fontSize: 12, color: "#c8b89a" }}>{c}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Briefing */}
        {!briefing && (
          <button onClick={getDailyBriefing} disabled={loadingBriefing} style={{ width: "100%", padding: "18px", background: "linear-gradient(135deg,#c9a96e,#8a6a3a)", border: "none", borderRadius: 12, color: "#0f0e0d", fontSize: 15, cursor: loadingBriefing ? "not-allowed" : "pointer", fontFamily: "'Georgia', serif", letterSpacing: 2, fontWeight: "bold", opacity: loadingBriefing ? 0.7 : 1 }}>
            {loadingBriefing ? "Agent briffinq hazırlayır..." : "✦ Günün CEO Briffinqini Al"}
          </button>
        )}

        {briefing?.error && (
          <div style={{ background: "rgba(201,110,110,0.08)", border: "1px solid rgba(201,110,110,0.2)", borderRadius: 12, padding: "20px 24px" }}>
            <div style={{ color: "#c96e6e", fontSize: 14, marginBottom: 8 }}>⚠ Briffing hazırlanarkən xəta baş verdi</div>
            <div style={{ color: "#8a7a6a", fontSize: 12, marginBottom: 14 }}>{briefing.msg}</div>
            <button onClick={() => { setBriefing(null); getDailyBriefing(); }} style={{ background: "transparent", border: "1px solid #c96e6e", borderRadius: 8, color: "#c96e6e", padding: "8px 20px", cursor: "pointer", fontSize: 13, fontFamily: "'Georgia', serif" }}>↺ Yenidən cəhd et</button>
          </div>
        )}

        {briefing && !briefing.error && (
          <div style={{ background: "rgba(201,169,110,0.06)", border: "1px solid rgba(201,169,110,0.2)", borderRadius: 16, padding: "28px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ fontSize: 10, color: "#c9a96e", letterSpacing: 4, textTransform: "uppercase" }}>CEO Briffinqi</div>
              <button onClick={() => setBriefing(null)} style={{ background: "transparent", border: "none", color: "#5a4a3a", cursor: "pointer", fontSize: 18 }}>×</button>
            </div>
            <div style={{ fontSize: 17, color: "#e8e0d5", marginBottom: 16, lineHeight: 1.6 }}>{briefing.salam}</div>
            <div style={{ fontSize: 14, color: "#c8b89a", lineHeight: 1.9, marginBottom: 20 }}>{briefing.gunun_ozeti}</div>
            {briefing.acil?.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 10, color: "#8a7a6a", letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>Prioritet</div>
                {briefing.acil.map((a, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "12px 14px", marginBottom: 8, display: "flex", gap: 12 }}>
                    <span style={{ color: a.novbet === "yüksək" ? "#c96e6e" : "#c9a96e", fontSize: 14 }}>{a.novbet === "yüksək" ? "⚠" : "◷"}</span>
                    <div>
                      <div style={{ fontSize: 13, color: "#e8e0d5", marginBottom: 3 }}>{a.baslig}</div>
                      <div style={{ fontSize: 12, color: "#8a7a6a" }}>{a.izah}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ background: "rgba(106,184,122,0.08)", borderRadius: 10, padding: "14px" }}>
                <div style={{ fontSize: 10, color: "#6ab87a", letterSpacing: 2, marginBottom: 6 }}>FÜRSƏT</div>
                <div style={{ fontSize: 13, color: "#c8b89a" }}>💡 {briefing.imkan}</div>
              </div>
              <div style={{ background: "rgba(201,169,110,0.08)", borderRadius: 10, padding: "14px" }}>
                <div style={{ fontSize: 10, color: "#c9a96e", letterSpacing: 2, marginBottom: 6 }}>MOTİVASİYA</div>
                <div style={{ fontSize: 13, color: "#c8b89a" }}>✦ {briefing.motivasiya}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
