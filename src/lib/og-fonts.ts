import { readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(process.cwd(), "src/assets/fonts");

export async function loadOgFonts() {
  const [audiowide, ubuntu, grotesk] = await Promise.all([
    readFile(join(dir, "Audiowide-Regular.ttf")),
    readFile(join(dir, "Ubuntu-Bold.ttf")),
    readFile(join(dir, "SpaceGrotesk-Regular.ttf")),
  ]);

  return [
    { name: "Audiowide", data: audiowide, style: "normal" as const, weight: 400 as const },
    { name: "Ubuntu", data: ubuntu, style: "normal" as const, weight: 700 as const },
    { name: "Space Grotesk", data: grotesk, style: "normal" as const, weight: 400 as const },
  ];
}