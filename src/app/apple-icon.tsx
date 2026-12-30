import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #10B981 0%, #0D9488 100%)",
          borderRadius: 40,
        }}
      >
        <svg viewBox="0 0 64 64" width="144" height="144" fill="none">
          <circle cx="32" cy="32" r="22" stroke="#FFFFFF" strokeWidth="3.2" strokeOpacity="0.35" />
          <circle cx="32" cy="32" r="13.5" stroke="#FFFFFF" strokeWidth="3.2" strokeOpacity="0.7" />
          <path d="M32 32L47.5 18.5" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="32" cy="32" r="4.8" fill="#FFFFFF" />
          <circle cx="47.5" cy="18.5" r="3.8" fill="#A7F3D0" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
