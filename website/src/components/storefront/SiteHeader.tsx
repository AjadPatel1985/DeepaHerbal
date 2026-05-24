import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Headset, LogOut, Menu, ShoppingBag, User, X } from "lucide-react";

import { logoMarkSrc, projectName } from "../../constants/branding";
import { apiOrigin } from "../../config/api";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { getWebsiteCategories, type WebsiteCategoryItem } from "../../services/storefront/categoryService";

const FALLBACK_CATEGORY_IMAGE =
  "https://images.unsplash.com/photo-1611077094726-11cf1fa4f6a3?auto=format&fit=crop&w=640&q=80";

function categoryImageUrl(image?: string | null) {
  if (!image?.trim()) return FALLBACK_CATEGORY_IMAGE;
  const s = image.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

export const SiteHeader = () => {
  const { user, logout } = useAuth();
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [productsMegaMenuTop, setProductsMegaMenuTop] = useState(0);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [productCategories, setProductCategories] = useState<WebsiteCategoryItem[]>([]);
  const headerRef = useRef<HTMLElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const productsTriggerRef = useRef<HTMLDivElement>(null);
  const productsMenuLeaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const location = useLocation();

  const clearProductsMenuLeaveTimer = () => {
    if (productsMenuLeaveTimerRef.current) {
      clearTimeout(productsMenuLeaveTimerRef.current);
      productsMenuLeaveTimerRef.current = null;
    }
  };

  const openProductsMenu = () => {
    clearProductsMenuLeaveTimer();
    const el = productsTriggerRef.current;
    if (el) {
      setProductsMegaMenuTop(el.getBoundingClientRect().bottom);
    }
    setProductsMenuOpen(true);
  };

  const scheduleProductsMenuClose = () => {
    clearProductsMenuLeaveTimer();
    productsMenuLeaveTimerRef.current = setTimeout(() => {
      setProductsMenuOpen(false);
      productsMenuLeaveTimerRef.current = null;
    }, 220);
  };

  useLayoutEffect(() => {
    if (!productsMenuOpen) return;
    const updateTop = () => {
      const el = productsTriggerRef.current;
      if (!el) return;
      setProductsMegaMenuTop(el.getBoundingClientRect().bottom);
    };
    updateTop();
    window.addEventListener("resize", updateTop);
    window.addEventListener("scroll", updateTop, true);
    return () => {
      window.removeEventListener("resize", updateTop);
      window.removeEventListener("scroll", updateTop, true);
    };
  }, [productsMenuOpen]);

  useEffect(() => {
    return () => clearProductsMenuLeaveTimer();
  }, []);

  useEffect(() => {
    if (!productsMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        clearProductsMenuLeaveTimer();
        setProductsMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [productsMenuOpen]);

  useEffect(() => {
    headerRef.current?.querySelectorAll("details").forEach((node) => {
      (node as HTMLDetailsElement).open = false;
    });
    clearProductsMenuLeaveTimer();
    setProductsMenuOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!profileMenuRef.current?.contains(target)) {
        setProfileMenuOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const categories = await getWebsiteCategories({ page: 1, limit: 50 });
        if (!active) return;
        setProductCategories(categories);
      } catch {
        if (!active) return;
        setProductCategories([]);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const productsActive = location.pathname === "/products" || location.pathname.startsWith("/products/");
  /** Desktop primary links — underline accent, no pill cluster */
  const navLink = (isActive: boolean) =>
    `relative inline-flex min-h-[44px] items-center gap-1 border-b-2 px-3 py-2.5 text-sm font-medium tracking-tight transition-colors focus-visible:outline focus-visible:ring-2 focus-visible:ring-emerald-500/30 focus-visible:ring-offset-2 rounded-t-md ${
      isActive
        ? "border-emerald-600 text-emerald-900"
        : "border-transparent text-slate-600 hover:border-slate-200 hover:text-emerald-900"
    }`;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/70"
    >
      <div className="relative z-40 mx-auto min-w-0 max-w-7xl px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="grid min-w-0 grid-cols-[1fr_auto] items-center gap-2 sm:gap-3 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-8 xl:gap-10">
          <div className="flex min-w-0 items-center gap-2 justify-self-start sm:gap-3">
            <button
              type="button"
              className="inline-flex shrink-0 rounded-lg border border-slate-200/90 bg-white p-2 text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-emerald-900 lg:hidden"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
              <span className="sr-only">Toggle menu</span>
            </button>

            <Link
              to="/"
              className="flex min-w-0 items-center gap-2.5 rounded-lg py-0.5 pr-1 transition hover:opacity-90 sm:gap-3"
            >
              <img
                src={logoMarkSrc}
                alt=""
                width={44}
                height={44}
                className="h-9 w-9 shrink-0 rounded-lg object-cover shadow-sm ring-1 ring-slate-200/70 sm:h-10 sm:w-10"
              />
              <span className="min-w-0 text-left">
                <span className="block truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg">{projectName}</span>
                <span className="hidden truncate text-[11px] font-medium uppercase tracking-wider text-slate-500 sm:block">
                  Herbal &amp; Ayurveda
                </span>
              </span>
            </Link>
          </div>

          <nav
            className="hidden min-w-0 items-end justify-center justify-self-center border-b border-slate-200/70 lg:flex"
            aria-label="Primary"
          >
            <div className="flex min-w-0 flex-wrap items-end justify-center gap-0.5 sm:gap-1">
              <NavLink to="/" end className={({ isActive }) => navLink(isActive)}>
                Home
              </NavLink>
              <div ref={productsTriggerRef} className="relative" onMouseEnter={openProductsMenu} onMouseLeave={scheduleProductsMenuClose}>
                <Link
                  to="/products"
                  className={`${navLink(productsActive)} gap-0.5`}
                  onClick={() => {
                    clearProductsMenuLeaveTimer();
                    setProductsMenuOpen(false);
                  }}
                >
                  <span>Products</span>
                  <ChevronDown
                    size={15}
                    aria-hidden
                    className={`shrink-0 text-slate-400 transition-transform duration-200 ${productsMenuOpen ? "rotate-180" : ""}`}
                  />
                </Link>
                {productsMenuOpen ? (
                  <div
                    className="fixed left-1/2 z-[60] w-[min(920px,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] -translate-x-1/2 pt-3"
                    style={{ top: productsMegaMenuTop }}
                    onMouseEnter={openProductsMenu}
                    onMouseLeave={scheduleProductsMenuClose}
                  >
                    <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-2xl shadow-slate-900/10 ring-1 ring-slate-900/[0.04] sm:p-4">
                      <div className="mx-auto flex max-h-[min(70vh,480px)] w-full max-w-4xl flex-wrap justify-center gap-4 overflow-y-auto sm:gap-5">
                        {productCategories.length === 0 ? (
                          <p className="w-full py-6 text-center text-sm text-slate-500">Browse all products by category soon.</p>
                        ) : (
                          productCategories.map((item) => (
                            <Link
                              key={item._id}
                              to={`/products?category=${encodeURIComponent(item.slug)}`}
                              className="block w-36 shrink-0 sm:w-40 md:w-44"
                              onClick={() => {
                                clearProductsMenuLeaveTimer();
                                setProductsMenuOpen(false);
                              }}
                            >
                              <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                                <img
                                  src={categoryImageUrl(item.image)}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              </div>
                              <p className="mt-2 truncate text-center text-sm font-medium text-slate-800">{item.name}</p>
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
              <NavLink to="/blogs" className={({ isActive }) => navLink(isActive)}>
                Blog
              </NavLink>
              <NavLink to="/contact" className={({ isActive }) => navLink(isActive)}>
                Contact
              </NavLink>
            </div>
          </nav>

          <div className="hidden min-w-0 items-center gap-2 justify-self-end sm:gap-2.5 lg:flex">
            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-emerald-900"
              aria-label="Open cart"
            >
              <ShoppingBag size={20} strokeWidth={1.75} aria-hidden />
              {itemCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-semibold text-white shadow-sm">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              ) : null}
            </button>
            {user ? (
              <div ref={profileMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((open) => !open)}
                  className={`relative inline-flex min-h-[44px] items-center gap-0.5 border-b-2 px-3 py-2.5 text-sm font-medium tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 focus-visible:ring-offset-2 rounded-t-md ${
                    profileMenuOpen
                      ? "border-emerald-600 text-emerald-900"
                      : "border-transparent text-slate-600 hover:border-slate-200 hover:text-emerald-900"
                  }`}
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                >
                  <User size={15} aria-hidden className="shrink-0 text-slate-500" />
                  <span className="max-w-[7rem] truncate sm:max-w-[9rem]">Profile</span>
                  <ChevronDown
                    size={15}
                    aria-hidden
                    className={`shrink-0 text-slate-400 transition-transform duration-200 ${profileMenuOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <div
                  className={`absolute right-0 top-[calc(100%+0.5rem)] z-40 w-56 origin-top-right rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/[0.04] transition ${
                    profileMenuOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                  }`}
                  role="menu"
                  aria-label="Profile menu"
                >
                  <Link
                    to="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-emerald-900"
                    role="menuitem"
                  >
                    <User size={15} aria-hidden />
                    Profile
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-emerald-900"
                    role="menuitem"
                  >
                    <ShoppingBag size={15} aria-hidden />
                    My orders
                  </Link>
                  <Link
                    to="/support"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-emerald-900"
                    role="menuitem"
                  >
                    <Headset size={15} aria-hidden />
                    Support
                  </Link>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      void logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                    role="menuitem"
                  >
                    <LogOut size={15} aria-hidden />
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="hidden h-7 w-px bg-slate-200 sm:block" aria-hidden />
                <Link
                  to="/login"
                  className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-emerald-900"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98]"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1 justify-self-end sm:gap-2 lg:hidden">
            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100"
              aria-label="Open cart"
            >
              <ShoppingBag size={20} strokeWidth={1.75} aria-hidden />
              {itemCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-semibold text-white">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              ) : null}
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100"
                aria-label="Sign out"
              >
                <LogOut size={20} aria-hidden />
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100"
              >
                <User size={20} aria-hidden />
                <span className="sr-only">Sign in</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <div
        id="mobile-menu"
        className={`relative z-30 border-t border-slate-200/90 bg-white lg:hidden ${mobileOpen ? "block shadow-lg shadow-slate-900/5" : "hidden"}`}
      >
        <div className="mx-auto flex max-h-[min(70vh,calc(100dvh-8rem))] min-w-0 max-w-7xl flex-col gap-5 overflow-y-auto px-4 py-4 sm:px-6">
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Menu</p>
            <div className="flex flex-col divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white overflow-hidden">
              <NavLink
                to="/"
                end
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3.5 text-sm font-medium transition ${isActive ? "bg-slate-50 text-emerald-900" : "text-slate-700 hover:bg-slate-50"}`
                }
              >
                Home
              </NavLink>
              <Link
                to="/products"
                className="px-4 py-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                onClick={() => setMobileOpen(false)}
              >
                Products
              </Link>
              <NavLink
                to="/blogs"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3.5 text-sm font-medium transition ${isActive ? "bg-slate-50 text-emerald-900" : "text-slate-700 hover:bg-slate-50"}`
                }
              >
                Blog
              </NavLink>
              <NavLink
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3.5 text-sm font-medium transition ${isActive ? "bg-slate-50 text-emerald-900" : "text-slate-700 hover:bg-slate-50"}`
                }
              >
                Contact
              </NavLink>
            </div>
          </div>

          {user ? (
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Your account</p>
              <div className="flex flex-col divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white overflow-hidden">
                <Link
                  to="/orders"
                  className="px-4 py-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  onClick={() => setMobileOpen(false)}
                >
                  My orders
                </Link>
                <Link
                  to="/support"
                  className="px-4 py-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  onClick={() => setMobileOpen(false)}
                >
                  Support
                </Link>
                <Link
                  to="/profile"
                  className="px-4 py-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  onClick={() => setMobileOpen(false)}
                >
                  Profile
                </Link>
              </div>
              <p className="mt-3 text-xs text-slate-500">Signed in as {user.email}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-4">
              <Link
                to="/login"
                className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
                onClick={() => setMobileOpen(false)}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-emerald-700 px-4 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
                onClick={() => setMobileOpen(false)}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
