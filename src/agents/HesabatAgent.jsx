import { useState, useCallback } from "react";

const SAMPLE_CSV = `Tarix,Müştəri,Material,Miqdar (m²),Məbləğ (AZN)
2025-01-06,Anar Hüseynov,Corian,24,1920
2025-01-06,Leyla Məmmədova,Kvars,18,2160
2025-01-07,Nigar Əliyeva,Sinter,30,4500
2025-01-07,Rauf Quliyev,Corian,12,960
2025-01-08,Samirə Nəsirov,Kvars,22,2640
2025-01-08,Elnur Babayev,Corian,8,640
2025-01-09,Günel Əhmədova,Sinter,15,2250
2025-01-09,Tural İsmayılov,Kvars,35,4200
2025-01-10,Fərid Hüseynli,Corian,20,1600
2025-01-10,Aytən Rəsulova,Sinter,10,1500`;

const PREV_CSV = `Tarix,Müştəri,Material,Miqdar (m²),Məbləğ (AZN)
2024-12-30,Müştəri A,Corian,20,1600
2024-12-30,Müştəri B,Kvars,15,1800
2024-12-31,Müştəri C,Sinter,25,3750
2025-01-01,Müştəri D,Corian,10,800
2025-01-02,Müştəri E,Kvars,28,3360
2025-01-03,Müştəri F,Corian,16,1280`;

function parseCSV(text) {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim());
  return lines.slice(1).map(line => {
    const values = line.split(",").map(v => v.trim());
    const row = {};
    headers.forEach((h, i) => row[h] = values[i]);
    return row;
  });
}

export default function HesabatAgent() {
  const [csvData, setCsvData] = useState(null);
  const [csvText, setCsvText] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const processFile = (text) => { setCsvText(text); setCsvData(parseCSV(text)); setReport(null); };
  const handleFile = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = (e) => processFile(e.target.result);
    reader.readAsText(file);
  }, []);

  const generateReport = async () => {
    setLoading(true); setReport(null);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 1000,
          system: "Sən Atelier şirkətinin maliyyə analitik agentisən. Həmişə yalnız təmiz JSON cavab ver.",
          messages: [{ role: "user", content: `Aşağıdakı satış məlumatlarını analiz et. Yalnız JSON cavab ver:\n\nBu həftə:\n${csvText}\n\nKeçən həftə:\n${PREV_CSV}\n\n{"umumSatis":<AZN>,"sifarisler":<say>,"umumi_m2":<m²>,"kecenHefteSatis":<AZN>,"artim_faiz":<faiz>,"enCoxSatanMaterial":"<ad>","enCoxSatanMaterial_meblег":<AZN>,"enCoxSatanMusteri":"<ad>","enCoxSatanMusteri_meblег":<AZN>,"materiallar":[{"ad":"Corian","m2":<>,"meblег":<>,"faiz":<>},{"ad":"Kvars","m2":<>,"meblег":<>,"faiz":<>},{"ad":"Sinter","m2":<>,"meblег":<>,"faiz":<>}],"ozet":"<2 cümlə>","tovsiye":"<1 tövsiyə>"}` }]
        })
      });
      const data = await response.json();
      const text = data.content.map(i => i.text || "").join("");
      const match = text.match(/\{[\s\S]*\}/);
      if (match) setReport(JSON.parse(match[0]));
    } catch { setReport({ error: true }); }
    setLoading(false);
  };

  const artimPos = report && parseFloat(report.artim_faiz) >= 0;

  return (
    <div style={{ minHeight: "100vh", background: "#0f0e0d", color: "#e8e0d5", fontFamily: "'Georgia', serif" }}>
      <div style={{ borderBottom: "1px solid #2a2520", padding: "24px 40px", background: "#161412" }}>
        <div style={{ fontSize: 10, letterSpacing: 5, color: "#8a7a6a", textTransform: "uppercase", marginBottom: 4 }}>Agent 1</div>
        <div style={{ fontSize: 20, color: "#e8e0d5" }}>📊 Həftəlik Hesabat Agenti</div>
      </div>
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 32px" }}>
        {!csvData && (
          <div>
            <div onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); setDragOver(false); }}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
              onClick={() => document.getElementById("hFile").click()}
              style={{ border: `2px dashed ${dragOver ? "#c9a96e" : "#2a2520"}`, borderRadius: 16, padding: "64px 40px", textAlign: "center", cursor: "pointer", background: "rgba(255,255,255,0.02)" }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>📁</div>
              <div style={{ fontSize: 16, color: "#c9a96e" }}>Logix-dən CSV faylı yükləyin</div>
              <div style={{ fontSize: 13, color: "#5a4a3a", marginTop: 8 }}>Sütunlar: Tarix, Müştəri, Material, Miqdar (m²), Məbləğ (AZN)</div>
              <input id="hFile" type="file" accept=".csv" style={{ display: "none" }} onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
            </div>
            <div style={{ textAlign: "center", margin: "20px 0", color: "#3a3028" }}>— və ya —</div>
            <button onClick={() => processFile(SAMPLE_CSV)} style={{ width: "100%", padding: "14px", background: "transparent", border: "1px solid #2a2520", borderRadius: 12, color: "#8a7a6a", fontSize: 14, cursor: "pointer" }}>Demo məlumatları ilə sınayin</button>
          </div>
        )}
        {csvData && !report && (
          <div>
            <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between" }}>
              <div style={{ color: "#c9a96e" }}>{csvData.length} sifariş yükləndi</div>
              <button onClick={() => { setCsvData(null); setCsvText(""); }} style={{ background: "transparent", border: "none", color: "#5a4a3a", cursor: "pointer" }}>← Geri</button>
            </div>
            <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid #2a2520", marginBottom: 24 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead><tr style={{ background: "#161412" }}>
                  {Object.keys(csvData[0]).map(h => <th key={h} style={{ padding: "11px 14px", textAlign: "left", color: "#8a7a6a", fontWeight: "normal", borderBottom: "1px solid #2a2520" }}>{h}</th>)}
                </tr></thead>
                <tbody>{csvData.map((row, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent" }}>
                    {Object.values(row).map((v, j) => <td key={j} style={{ padding: "10px 14px", borderBottom: "1px solid #1a1715", color: "#c8b89a" }}>{v}</td>)}
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <button onClick={generateReport} disabled={loading} style={{ width: "100%", padding: "16px", background: "linear-gradient(135deg, #c9a96e, #8a6a3a)", border: "none", borderRadius: 12, color: "#0f0e0d", fontSize: 15, cursor: "pointer", fontFamily: "'Georgia', serif", letterSpacing: 2, opacity: loading ? 0.7 : 1 }}>
              {loading ? "Hesabat hazırlanır..." : "✦ Hesabat Yarat"}
            </button>
          </div>
        )}
        {report && !report.error && (
          <div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
              <button onClick={() => { setCsvData(null); setCsvText(""); setReport(null); }} style={{ background: "transparent", border: "1px solid #2a2520", color: "#5a4a3a", cursor: "pointer", padding: "8px 16px", borderRadius: 8, fontSize: 12 }}>← Yeni Hesabat</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
              {[
                { label: "Ümumi Satış", value: `${report.umumSatis?.toLocaleString()} ₼`, sub: `${report.sifarisler} sifariş` },
                { label: "Artım", value: `${artimPos ? "+" : ""}${report.artim_faiz}%`, sub: `Keçən: ${report.kecenHefteSatis?.toLocaleString()} ₼`, c: artimPos ? "#6ab87a" : "#c96e6e" },
                { label: "Sahə", value: `${report.umumi_m2} m²`, sub: "Bu həftə" },
              ].map((k, i) => (
                <div key={i} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid #2a2520", borderRadius: 14, padding: "22px 18px" }}>
                  <div style={{ fontSize: 11, color: "#8a7a6a", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>{k.label}</div>
                  <div style={{ fontSize: 24, color: k.c || "#c9a96e", marginBottom: 4 }}>{k.value}</div>
                  <div style={{ fontSize: 12, color: "#5a4a3a" }}>{k.sub}</div>
                </div>
              ))}
            </div>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid #2a2520", borderRadius: 14, padding: "24px", marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#8a7a6a", letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>Material Bölgüsü</div>
              {report.materiallar?.map((m, i) => (
                <div key={i} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ color: "#c8b89a" }}>{m.ad}</span>
                    <span style={{ color: "#c9a96e" }}>{m.meblег?.toLocaleString()} ₼ · {m.m2} m²</span>
                  </div>
                  <div style={{ background: "#1a1715", borderRadius: 4, height: 5 }}>
                    <div style={{ height: "100%", borderRadius: 4, background: ["#c9a96e","#8a6a3a","#6a4a2a"][i], width: `${m.faiz}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div style={{ background: "rgba(201,169,110,0.06)", border: "1px solid rgba(201,169,110,0.2)", borderRadius: 14, padding: "24px" }}>
              <div style={{ fontSize: 11, color: "#c9a96e", letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>Agent Özəti</div>
              <div style={{ fontSize: 14, color: "#c8b89a", lineHeight: 1.8, marginBottom: 16 }}>{report.ozet}</div>
              <div style={{ fontSize: 13, color: "#c9a96e" }}>💡 {report.tovsiye}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
