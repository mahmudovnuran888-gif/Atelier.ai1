import { useState } from "react";
import HesabatAgent from "./agents/HesabatAgent";
import SifarisAgent from "./agents/SifarisAgent";
import AnbarAgent from "./agents/AnbarAgent";
import MusteriAgent from "./agents/MusteriAgent";
import Orkestrator from "./agents/Orkestrator";

const PAGES = [
  { id: "orkestrator", label: "Ana Panel",     icon: "✦", desc: "CEO briffinqi + ümumi baxış" },
  { id: "hesabat",    label: "Hesabat",         icon: "📊", desc: "Həftəlik satış analizi" },
  { id: "sifarisler", label: "Sifarişlər",      icon: "⚙",  desc: "Status izləmə + WhatsApp" },
  { id: "anbar",      label: "Anbar",           icon: "🏭", desc: "Material stok idarəsi" },
  { id: "musteri",    label: "Müştəri Xidməti", icon: "💬", desc: "Avtomatik cavab agenti" },
];

export default function App() {
  const [page, setPage] = useState("orkestrator");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const renderPage = () => {
    switch (page) {
      case "orkestrator":  return <Orkestrator />;
      case "hesabat":      return <HesabatAgent />;
      case "sifarisler":   return <SifarisAgent />;
      case "anbar":        return <AnbarAgent />;
      case "musteri":      return <MusteriAgent />;
      default:             return <Orkestrator />;
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0f0e0d", fontFamily: "'Georgia', serif" }}>
      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? 240 : 64,
        background: "#161412",
        borderRight: "1px solid #2a2520",
        transition: "width 0.3s ease",
        display: "flex", flexDirection: "column",
        overflow: "hidden", flexShrink: 0
      }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px", borderBottom: "1px solid #2a2520", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #c9a96e, #8a6a3a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>◈</div>
          {sidebarOpen && (
            <div>
              <div style={{ fontSize: 14, color: "#e8e0d5", letterSpacing: 1 }}>Atelier</div>
              <div style={{ fontSize: 10, color: "#5a4a3a", letterSpacing: 2, textTransform: "uppercase" }}>AI Ekosistemi</div>
            </div>
          )}
        </div>

        {/* Nav Items */}
        <nav style={{ flex: 1, padding: "16px 12px" }}>
          {PAGES.map(p => (
            <button key={p.id} onClick={() => setPage(p.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 12,
              padding: "12px", borderRadius: 10, marginBottom: 4,
              background: page === p.id ? "rgba(201,169,110,0.12)" : "transparent",
              border: `1px solid ${page === p.id ? "rgba(201,169,110,0.25)" : "transparent"}`,
              color: page === p.id ? "#c9a96e" : "#8a7a6a",
              cursor: "pointer", textAlign: "left", transition: "all 0.2s",
              fontFamily: "'Georgia', serif"
            }}
              onMouseOver={e => { if (page !== p.id) e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
              onMouseOut={e => { if (page !== p.id) e.currentTarget.style.background = "transparent"; }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>{p.icon}</span>
              {sidebarOpen && (
                <div>
                  <div style={{ fontSize: 13 }}>{p.label}</div>
                  <div style={{ fontSize: 10, color: "#3a3028", marginTop: 2 }}>{p.desc}</div>
                </div>
              )}
            </button>
          ))}
        </nav>

        {/* Toggle */}
        <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
          padding: "16px", background: "transparent", border: "none",
          borderTop: "1px solid #2a2520", color: "#3a3028",
          cursor: "pointer", fontSize: 16, textAlign: "center"
        }}>
          {sidebarOpen ? "◀" : "▶"}
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {renderPage()}
      </div>
    </div>
  );
}
