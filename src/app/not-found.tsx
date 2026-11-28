import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center space-y-4">
      <p className="text-5xl font-bold text-gameda-primary">404</p>
      <h1 className="text-2xl font-bold tracking-tight text-gameda-text">Página não encontrada</h1>
      <p className="text-sm text-gameda-muted">
        Esse endereço não existe ou foi removido.
      </p>
      <Link
        href="/"
        className="inline-block bg-gameda-primary hover:bg-gameda-primary-dark text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-sm"
      >
        Voltar para o início
      </Link>
    </div>
  );
}