"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import GameCover from "@/components/ui/game-cover";
import { useGameSearch } from "@/hooks/use-game-search";
import UserMenu from "@/components/layout/user-menu";
import NotificationsBell from "@/components/layout/notifications-bell";
import QuickSession from "@/components/session/quick-session";

const navItems = [
  { href: "/", label: "Início" },
  { href: "/explore", label: "Explorar" },
  { href: "/jogadores", label: "Jogadores"},
  { href: "/library", label: "Biblioteca" },
];

interface SearchBoxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function SearchBox({ open, onOpenChange }: SearchBoxProps) {
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  const hasQuery = query.trim().length > 0;
  const { results, loading } = useGameSearch(query, 5);

  const close = () => {
    onOpenChange(false);
    setQuery("");
  };

  useEffect(() => {
    if (!open) return;
    if (window.matchMedia("(max-width: 767px)").matches) {
      mobileInputRef.current?.focus();
    } else {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) {
        onOpenChange(false);
        setQuery("");
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
        setQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  const toggle = () => {
    if (open) close();
    else onOpenChange(true);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    router.push(results[0] ? `/game/${results[0].slug}` : "/explore");
    close();
  };

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        aria-label={open ? "Fechar pesquisa" : "Pesquisar jogos"}
        aria-expanded={open}
        onClick={toggle}
        className="flex cursor-pointer items-center text-gameda-text transition-colors hover:text-gameda-primary md:hidden"
      >
        <Search size={21} strokeWidth={1.8} />
      </button>
      <form
        onSubmit={handleSubmit}
        className={`hidden md:flex items-center border-b py-1.5 transition-all duration-200 ${
          open
            ? "border-gameda-accent px-2"
            : "border-transparent px-0"
        }`}
      >
        <button
          type="button"
          aria-label={open ? "Fechar pesquisa" : "Pesquisar jogos"}
          aria-expanded={open}
          onClick={toggle}
          className="flex cursor-pointer items-center text-gameda-text transition-colors hover:text-gameda-primary"
        >
          <Search size={21} strokeWidth={1.8} />
        </button>

        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          tabIndex={open ? 0 : -1}
          placeholder="Buscar jogos..."
          aria-label="Buscar jogos"
          className={`min-w-0 bg-transparent text-sm text-gameda-text placeholder:text-gameda-muted outline-none transition-all duration-200 ${
            open
              ? "ml-2 w-16 opacity-100 sm:w-36 md:w-40 lg:w-48"
              : "ml-0 w-0 opacity-0"
          }`}
        />
      </form>

      {open && (
        <div className="fixed left-1/2 top-[4.75rem] z-50 w-[min(24rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden border border-gameda-border bg-gameda-surface shadow-xl animate-fadeIn md:absolute md:left-auto md:right-0 md:top-full md:mt-3 md:w-[min(22rem,calc(100vw-2rem))] md:translate-x-0">
          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-b border-gameda-border p-3 md:hidden">
            <Search size={18} className="shrink-0 text-gameda-muted" />
            <input
              ref={mobileInputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar jogos..."
              aria-label="Buscar jogos"
              className="min-w-0 flex-1 bg-transparent text-sm text-gameda-text placeholder:text-gameda-muted outline-none"
            />
            <button type="submit" aria-label="Buscar" className="text-sm font-semibold text-gameda-primary">Buscar</button>
          </form>
          {!hasQuery && (
            <p className="px-4 py-3 text-xs text-gameda-muted">
              Comece a digitar para encontrar jogos no catálogo.
            </p>
          )}

          {hasQuery && results.length > 0 && (
            <ul className="p-1.5">
              {results.map((game) => (
                <li key={game.slug}>
                  <Link
                    href={`/game/${game.slug}`}
                    onClick={close}
                    className="group flex items-center gap-3 p-2 transition-colors hover:bg-gameda-sage/50"
                  >
                    <GameCover
                      title={game.title}
                      coverUrl={game.coverUrl}
                      className="h-12 w-9 text-xs"
                    />
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-medium text-gameda-text transition-colors group-hover:text-gameda-primary">
                        {game.title}
                      </span>
                      <span className="block truncate text-xs text-gameda-muted">
                        {game.genre}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {hasQuery && loading && results.length === 0 && (
            <p className="px-4 py-3 text-sm text-gameda-muted">Buscando...</p>
          )}

          {hasQuery && !loading && results.length === 0 && (
            <p className="px-4 py-3 text-sm text-gameda-muted">
              Nenhum jogo encontrado para &quot;{query.trim()}&quot;.
            </p>
          )}

          <Link
            href="/explore"
            onClick={close}
            className="block border-t border-gameda-border px-4 py-2.5 text-xs font-medium text-gameda-primary transition-colors hover:bg-gameda-sage/40"
          >
            Ver catálogo completo →
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const linkClass = (href: string) =>
    `relative py-2 text-[13px] tracking-wide transition-colors after:absolute after:inset-x-0 after:-bottom-[2px] after:h-[2px] after:origin-left after:bg-gameda-accent after:transition-transform ${
      isActive(href)
        ? "font-bold text-gameda-text after:scale-x-100"
        : "font-medium text-gameda-muted after:scale-x-0 hover:text-gameda-text hover:after:scale-x-100"
    }`;

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gameda-brown/20 bg-gameda-surface/95 backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:h-20 lg:px-8">
        <Link
          href="/"
          aria-label="Gameda — início"
          className="logo w-fit text-2xl tracking-tight text-gameda-text sm:text-3xl md:text-4xl"
        >
          gameda<span className="text-gameda-accent">.</span>
        </Link>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 md:flex"
          aria-label="Navegação principal"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={linkClass(item.href)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-3 text-gameda-text sm:gap-4">
          <SearchBox open={searchOpen} onOpenChange={setSearchOpen} />
          <div className="contents">
            <QuickSession />
            <NotificationsBell />
          </div>
          <UserMenu className="hidden md:flex" />

          <button
            type="button"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex cursor-pointer items-center justify-center border-l border-gameda-border pl-3 text-gameda-text transition-colors hover:text-gameda-accent md:hidden"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navegação móvel"
          className="absolute right-4 top-full z-50 mt-2 w-60 overflow-hidden border border-gameda-border bg-gameda-surface p-2 shadow-xl md:hidden sm:right-6"
        >
          <div className="flex flex-col">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  isActive(item.href)
                    ? "bg-gameda-sage/60 font-semibold text-gameda-primary"
                    : "text-gameda-text hover:bg-gameda-sage/40"
                }`}
              >
                {item.label}
              </Link>
            ))}

            <div className="my-1 border-t border-gameda-border" />

            <div className="px-2 py-2">
              <UserMenu className="flex" />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
