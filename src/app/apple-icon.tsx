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
          background: "#0B3B2E",
          borderRadius: 34,
        }}
      >
        <svg viewBox="0 0 64 64" width="144" height="144" fill="none">
          <circle cx="32" cy="32" r="21" stroke="#F6F5F0" strokeWidth="2.8" strokeOpacity="0.35" />
          <circle cx="32" cy="32" r="12" stroke="#F6F5F0" strokeWidth="2.8" strokeOpacity="0.75" />
          <path d="M32 32L47 17" stroke="#F6F5F0" strokeWidth="3.6" strokeLinecap="square" />
          <circle cx="32" cy="32" r="4" fill="#F6F5F0" />
          <circle cx="47" cy="17" r="3.4" fill="#D97706" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
