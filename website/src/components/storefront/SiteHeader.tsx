import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [productCategories, setProductCategories] = useState<WebsiteCategoryItem[]>([]);
  const headerRef = useRef<HTMLElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    headerRef.current?.querySelectorAll("details").forEach((node) => {
      (node as HTMLDetailsElement).open = false;
    });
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

  return (
    <header ref={headerRef} className="sticky top-0 z-30 border-b border-emerald-100 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            className="inline-flex rounded-lg border border-emerald-200 p-2 text-emerald-900 lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
            <span className="sr-only">Toggle menu</span>
          </button>

          <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2">
            <img
              src={logoMarkSrc}
              alt=""
              width={44}
              height={44}
              className="shrink-0 rounded-full ring-2 ring-emerald-100"
            />
            <span className="min-w-0">
              <span className="block truncate text-base font-bold text-emerald-900 sm:text-lg">{projectName}</span>
              <span className="block text-xs text-slate-500">Herbal &amp; Ayurveda</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-4 text-sm font-medium text-slate-700 lg:flex">
            <Link to="/" className="hover:text-emerald-800">
              Home
            </Link>
            <div
              className="relative"
              onMouseEnter={() => setProductsMenuOpen(true)}
              onMouseLeave={() => setProductsMenuOpen(false)}
            >
              <Link
                to="/products"
                className="inline-flex items-center hover:text-emerald-800"
                onClick={() => setProductsMenuOpen(false)}
              >
                Products
              </Link>
              <div
                className={`absolute left-1/2 top-full z-40 h-4 w-[920px] -translate-x-1/2 ${
                  productsMenuOpen ? "visible" : "invisible"
                }`}
              />
              <div
                className={`absolute left-1/2 top-[calc(100%+0.5rem)] z-40 w-[920px] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl transition duration-150 ${
                  productsMenuOpen ? "visible opacity-100" : "invisible opacity-0"
                }`}
              >
                <div className="grid grid-cols-5 gap-4">
                  {productCategories.map((item) => (
                    <Link
                      key={item._id}
                      to={`/products?category=${encodeURIComponent(item.name)}`}
                      className="block min-w-0"
                      onClick={() => setProductsMenuOpen(false)}
                    >
                      <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                        <img
                          src={categoryImageUrl(item.image)}
                          alt={item.name}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <p className="mt-2 truncate text-sm font-medium text-slate-800">{item.name}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <Link to="/blogs" className="hover:text-emerald-800">
              Blog
            </Link>
            <Link to="/contact" className="hover:text-emerald-800">
              Contact Us
            </Link>
            <button type="button" onClick={openCart} className="relative rounded-lg p-2 hover:bg-emerald-50" aria-label="Open cart">
              <ShoppingBag size={18} />
              {itemCount > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-700 px-1 text-[10px] text-white">
                  {itemCount}
                </span>
              ) : null}
            </button>
            {user ? (
              <>
                <div ref={profileMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((open) => !open)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 transition ${
                      profileMenuOpen
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-transparent text-slate-700 hover:border-emerald-100 hover:bg-emerald-50 hover:text-emerald-900"
                    }`}
                    aria-haspopup="menu"
                    aria-expanded={profileMenuOpen}
                  >
                    <User size={16} aria-hidden />
                    <span>Profile</span>
                    <ChevronDown
                      size={16}
                      aria-hidden
                      className={`transition-transform ${profileMenuOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  <div
                    className={`absolute right-0 top-[calc(100%+0.5rem)] z-40 w-52 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg transition ${
                      profileMenuOpen
                        ? "visible translate-y-0 opacity-100"
                        : "invisible -translate-y-1 opacity-0"
                    }`}
                    role="menu"
                    aria-label="Profile menu"
                  >
                    <Link
                      to="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                      role="menuitem"
                    >
                      <User size={15} aria-hidden />
                      Profile
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                      role="menuitem"
                    >
                      <ShoppingBag size={15} aria-hidden />
                      My orders
                    </Link>
                    <Link
                      to="/support"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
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
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                      role="menuitem"
                    >
                      <LogOut size={15} aria-hidden />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-emerald-800">
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800"
                >
                  Register
                </Link>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <button type="button" onClick={openCart} className="relative inline-flex rounded-full p-2 text-slate-700 hover:bg-emerald-50" aria-label="Open cart">
              <ShoppingBag size={20} aria-hidden />
              {itemCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-700 px-1 text-[10px] text-white">
                  {itemCount}
                </span>
              ) : null}
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex rounded-full p-2 text-slate-700 hover:bg-emerald-50"
                aria-label="Sign out"
              >
                <LogOut size={20} aria-hidden />
              </button>
            ) : (
              <Link to="/login" className="inline-flex rounded-full p-2 text-slate-700 hover:bg-emerald-50">
                <User size={20} aria-hidden />
                <span className="sr-only">Sign in</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`border-t border-emerald-100 bg-white lg:hidden ${mobileOpen ? "block" : "hidden"}`}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4">
          <Link
            to="/"
            className="rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm font-medium text-emerald-900"
            onClick={() => setMobileOpen(false)}
          >
            Home
          </Link>
          <Link
            to="/products"
            className="rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm font-medium text-emerald-900"
            onClick={() => setMobileOpen(false)}
          >
            Products
          </Link>
          <Link
            to="/contact"
            className="rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm font-medium text-emerald-900"
            onClick={() => setMobileOpen(false)}
          >
            Contact support
          </Link>
          <Link
            to="/blogs"
            className="rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm font-medium text-emerald-900"
            onClick={() => setMobileOpen(false)}
          >
            Blog
          </Link>
          {user ? (
            <>
              <Link
                to="/orders"
                className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900"
                onClick={() => setMobileOpen(false)}
              >
                My Orders
              </Link>
              <Link
                to="/support"
                className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900"
                onClick={() => setMobileOpen(false)}
              >
                Support
              </Link>
              <Link
                to="/profile"
                className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900"
                onClick={() => setMobileOpen(false)}
              >
                Profile
              </Link>
              <span className="text-xs text-slate-600">Signed in as {user.email}</span>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg bg-emerald-700 px-3 py-2 text-center text-sm font-medium text-white"
                onClick={() => setMobileOpen(false)}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-emerald-50 px-3 py-2 text-center text-sm font-medium text-emerald-900"
                onClick={() => setMobileOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
