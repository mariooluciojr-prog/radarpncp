import { ImageResponse } from "next/og";

export const alt = "RadarPNCP — Alertas Automáticos de Licitações Públicas no Telegram";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #070B14 0%, #0C1628 60%, #071E1B 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        {/* Marca */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 16,
                background: "linear-gradient(135deg, #10B981 0%, #0D9488 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg viewBox="0 0 64 64" width="42" height="42" fill="none">
                <circle cx="32" cy="32" r="22" stroke="#FFFFFF" strokeWidth="3.2" strokeOpacity="0.35" />
                <circle cx="32" cy="32" r="13.5" stroke="#FFFFFF" strokeWidth="3.2" strokeOpacity="0.7" />
                <path d="M32 32L47.5 18.5" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
                <circle cx="32" cy="32" r="4.8" fill="#FFFFFF" />
                <circle cx="47.5" cy="18.5" r="3.8" fill="#A7F3D0" />
              </svg>
            </div>
            <div style={{ fontSize: 34, fontWeight: 800, display: "flex" }}>
              <span>Radar</span>
              <span style={{ color: "#10B981" }}>PNCP</span>
            </div>
          </div>

          <div
            style={{
              padding: "10px 20px",
              borderRadius: 999,
              border: "1px solid rgba(52, 211, 153, 0.35)",
              background: "rgba(16, 185, 129, 0.12)",
              color: "#6EE7B7",
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            API Oficial PNCP • Lei 14.133/2021
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 940 }}>
          <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1.5 }}>
            Encontre licitações certas antes dos seus concorrentes
          </div>
          <div style={{ fontSize: 26, color: "#CBD5E1", lineHeight: 1.4 }}>
            Monitoramento automático de pregões eletrônicos e dispensas de licitação com alertas
            filtrados direto no Telegram.
          </div>
        </div>

        {/* Rodapé de métricas */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: 28,
            fontSize: 20,
            color: "#94A3B8",
          }}
        >
          <div style={{ display: "flex", gap: 40 }}>
            <span>27 Estados + DF</span>
            <span>5.570 Municípios</span>
            <span style={{ color: "#34D399", fontWeight: 700 }}>Grátis ou R$ 39,90/mês no Pix</span>
          </div>
          <span style={{ color: "#E2E8F0", fontWeight: 600 }}>Busca ao vivo sem cadastro</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
