import Image from "next/image";

const palettes = [
  "bg-linear-to-br from-[#D97942] to-[#594333]",
  "bg-linear-to-br from-[#52765B] to-[#343A35]",
  "bg-linear-to-br from-[#B96C48] to-[#6F4435]",
  "bg-linear-to-br from-[#8B9B79] to-[#3E5E47]",
];

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) >>> 0;
  }
  return h;
}

// Só troca o tamanho padrão em URLs de capa da IGDB; qualquer outra passa igual
function retinaCover(url: string) {
  return url.replace(
    /^(https:\/\/images\.igdb\.com\/igdb\/image\/upload\/t_cover_big)\//,
    "$1_2x/",
  );
}

interface GameCoverProps {
  title: string;
  coverUrl?: string | null;
  className?: string; // controla tamanho: ex. "w-16 h-20"
  sizes?: string; // largura exibida, para o navegador baixar a imagem certa
  priority?: boolean; // capa principal da página: carrega primeiro
}

export default function GameCover({
  title,
  coverUrl,
  className = "w-16 h-20",
  sizes = "(max-width: 768px) 96px, 224px",
  priority = false,
}: GameCoverProps) {
  if (coverUrl) {
    return (
      <div
        className={`${className} relative shrink-0 overflow-hidden rounded-lg bg-[#343A35]/10 shadow-sm`}
      >
        <Image
          src={priority ? retinaCover(coverUrl) : coverUrl}
          alt={`Capa de ${title}`}
          fill
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="object-cover"
        />
      </div>
    );
  }

  const palette = palettes[hash(title) % palettes.length];
  const initials = title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div
      role="img"
      aria-label={`Capa de ${title}`}
      className={`${palette} ${className} shrink-0 rounded-lg flex items-center justify-center text-[#F5F0E6] font-bold tracking-tight shadow-sm select-none`}
    >
      {initials}
    </div>
  );
}