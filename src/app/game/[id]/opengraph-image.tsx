import { ImageResponse } from "next/og";
import { getGameBySlug } from "@/lib/igdb";
import { loadOgFonts } from "@/lib/og-fonts";

export const alt = "Jogo no Gameda";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function GameOgImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [game, fonts] = await Promise.all([getGameBySlug(id), loadOgFonts()]);

  // Versão maior da capa da IGDB, para não ficar borrada
  const cover = game?.coverUrl?.replace("t_cover_big", "t_cover_big_2x") ?? null;
  const title = game?.name ?? "Gameda";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "60px 80px",
          background: "#F0EEE5",
          color: "#252923",
          fontFamily: "Space Grotesk",
        }}
      >
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt=""
            width={380}
            height={510}
            style={{ borderRadius: 20, objectFit: "cover" }}
          />
        )}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginLeft: cover ? 70 : 0,
            flex: 1,
          }}
        >
          <div style={{ fontSize: 44, fontFamily: "Audiowide", color: "#52765B" }}>
            gameda
          </div>
          <div
            style={{
              fontSize: title.length > 30 ? 56 : 72,
              fontFamily: "Ubuntu",
              fontWeight: 700,
              marginTop: 24,
              lineHeight: 1.1,
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 30, marginTop: 28, color: "#77776E" }}>
            Resenhas, sessões e quem está jogando.
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}