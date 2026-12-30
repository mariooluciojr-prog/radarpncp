import { ImageResponse } from "next/og";

export const alt = "EditaisJá — Inteligência e Alertas de Licitações Públicas no Telegram";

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
          background: "#F6F5F0",
          color: "#111315",
          fontFamily: "sans-serif",
          border: "16px solid #0B3B2E",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 10,
                background: "#0B3B2E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg viewBox="0 0 64 64" width="38" height="38" fill="none">
                <circle cx="32" cy="32" r="21" stroke="#F6F5F0" strokeWidth="3" strokeOpacity="0.35" />
                <circle cx="32" cy="32" r="12" stroke="#F6F5F0" strokeWidth="3" strokeOpacity="0.8" />
                <path d="M32 32L47 17" stroke="#F6F5F0" strokeWidth="4" strokeLinecap="square" />
                <circle cx="32" cy="32" r="4" fill="#F6F5F0" />
              </svg>
            </div>
            <div style={{ fontSize: 34, fontWeight: 700, display: "flex", gap: 4 }}>
              <span>Editais</span>
              <span style={{ color: "#0B3B2E" }}>JÁ</span>
            </div>
          </div>

          <div
            style={{
              padding: "8px 18px",
              borderRadius: 6,
              border: "1px solid #0B3B2E",
              color: "#0B3B2E",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: 1,
            }}
          >
            API OFICIAL PNCP • LEI 14.133/2021
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 920 }}>
          <div style={{ fontSize: 58, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5 }}>
            Monitoramento inteligente de licitações públicas no Brasil.
          </div>
          <div style={{ fontSize: 25, color: "#525961", lineHeight: 1.45 }}>
            Pregões eletrônicos e dispensas filtrados por palavra-chave, cidade e valor, entregues
            diretamente no seu Telegram.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #D7D4C8",
            paddingTop: 26,
            fontSize: 20,
            color: "#525961",
          }}
        >
          <div style={{ display: "flex", gap: 36 }}>
            <span>27 Estados + DF</span>
            <span>5.570 Municípios</span>
            <span style={{ color: "#0B3B2E", fontWeight: 700 }}>Grátis ou R$ 39,90/mês no Pix</span>
          </div>
          <span style={{ color: "#111315", fontWeight: 600 }}>editaisja.com.br</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
