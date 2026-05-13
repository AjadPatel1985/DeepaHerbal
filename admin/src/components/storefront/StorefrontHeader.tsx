type StorefrontHeaderProps = {
  links: { href: string; label: string; active?: boolean }[];
};

export const StorefrontHeader = ({ links }: StorefrontHeaderProps) => {
  return (
    <header className="sticky top-0 z-20 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">DeepaHerbal Style</p>
          <h1 className="truncate text-lg font-bold sm:text-xl">Ayurvedic Wellness Storefront (UI)</h1>
        </div>

        <nav className="flex min-w-0 flex-wrap items-center gap-2 text-sm sm:gap-3">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={link.active
                ? "rounded-full bg-emerald-700 px-3 py-1.5 font-semibold text-white"
                : "rounded-full bg-emerald-50 px-3 py-1.5 font-medium text-emerald-800"}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
};
