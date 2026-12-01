import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og-fonts";

export const alt = "Gameda: tudo o que você joga, num só lugar";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const fonts = await loadOgFonts();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#F0EEE5",
          color: "#252923",
          fontFamily: "Space Grotesk",
        }}
      >
        <div style={{ fontSize: 120, fontFamily: "Audiowide", color: "#52765B" }}>
          gameda
        </div>
        <div style={{ fontSize: 52, fontFamily: "Ubuntu", fontWeight: 700, marginTop: 24 }}>
          Tudo o que você joga, num só lugar.
        </div>
        <div style={{ fontSize: 30, marginTop: 24, color: "#77776E" }}>
          Biblioteca, sessões, resenhas e amigos.
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}