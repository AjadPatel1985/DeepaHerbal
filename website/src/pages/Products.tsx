import { useCallback, useEffect, useMemo, useState } from "react";
import { Star, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

import { apiOrigin } from "../config/api";
import { useCart } from "../contexts/CartContext";
import { getWebsiteProducts, type WebsiteProductItem } from "../services/storefront/productCatalogService";
import { Seo } from "../seo/Seo";

const DUMMY_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=700&q=80";

function imageUrl(path?: string) {
  if (!path?.trim()) return DUMMY_PRODUCT_IMAGE;
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

export function ProductsPage() {
  const { addToCart } = useCart();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("best-selling");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [products, setProducts] = useState<WebsiteProductItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const selectedCategory = (searchParams.get("category") || "").trim();
  const allProducts = products;

  const categoryFiltered = useMemo(
    () =>
      !selectedCategory
        ? allProducts
        : allProducts.filter((p) => {
            const cat = (p.category?.name || "").trim().toLowerCase();
            const q = selectedCategory.toLowerCase();
            return cat.includes(q) || q.includes(cat);
          }),
    [allProducts, selectedCategory],
  );

  const productTypes = useMemo(() => {
    const values = new Set<string>();
    categoryFiltered.forEach((p) => {
      const v = (p.category?.name || "Uncategorized").trim();
      if (v) values.add(v);
    });
    return Array.from(values);
  }, [categoryFiltered]);

  const searched = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categoryFiltered.filter((p) => {
      const matchesType =
        selectedTypes.length === 0 || selectedTypes.includes((p.category?.name || "Uncategorized").trim());
      if (!matchesType) return false;
      if (!q) return true;
      const bag = `${p.name || ""} ${p.shortDescription || ""} ${p.description || ""} ${p.category?.name || ""}`.toLowerCase();
      return bag.includes(q);
    });
  }, [categoryFiltered, searchQuery, selectedTypes]);

  const visibleProducts = useMemo(() => {
    const items = [...searched];
    if (sortBy === "alphabetical-az") items.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === "alphabetical-za") items.sort((a, b) => b.name.localeCompare(a.name));
    else if (sortBy === "price-low-high") items.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    else if (sortBy === "price-high-low") items.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    else if (sortBy === "newest")
      items.sort((a, b) => new Date((b as { createdAt?: string }).createdAt || 0).getTime() - new Date((a as { createdAt?: string }).createdAt || 0).getTime());
    else if (sortBy === "oldest")
      items.sort((a, b) => new Date((a as { createdAt?: string }).createdAt || 0).getTime() - new Date((b as { createdAt?: string }).createdAt || 0).getTime());
    else items.sort((a, b) => Number(b.reviewCount || 0) - Number(a.reviewCount || 0));
    return items;
  }, [searched, sortBy]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getWebsiteProducts({ page, limit: 24 });
      setProducts(res.products);
      setTotalPages(res.pagination.totalPages);
    } catch {
      setProducts([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="min-w-0 bg-[#f7f7f7]">
      <Seo
        title="Products"
        description="Shop herbal and Ayurvedic wellness products on DeepaHerbal—authentic formulations, clear pricing, and home delivery."
      />
      <section className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-full border border-slate-200 bg-white px-4 py-3">
          <button
            type="button"
            onClick={() => setShowFilters(true)}
            className="inline-flex items-center rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700"
          >
            Show filter
          </button>
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-slate-600 sm:text-sm">
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs text-slate-700 outline-none sm:text-sm"
            >
              <option value="best-selling">Best selling</option>
              <option value="alphabetical-az">Alphabetically, A-Z</option>
              <option value="alphabetical-za">Alphabetically, Z-A</option>
              <option value="price-low-high">Price, low to high</option>
              <option value="price-high-low">Price, high to low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">Loading products…</div>
        ) : visibleProducts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No products found for this category.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visibleProducts.map((p) => {
              const img = imageUrl(p.images?.[0]);
              const hasDiscount = p.mrp != null && Number(p.mrp) > Number(p.price);
              const discountValue = hasDiscount ? Math.max(0, Math.round(Number(p.mrp) - Number(p.price))) : 0;
              return (
                <article
                  key={p._id}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-[#f4f5f6] shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-500/70 hover:bg-white hover:shadow-xl hover:shadow-emerald-900/[0.08] focus-within:-translate-y-1 focus-within:border-emerald-500/70 focus-within:bg-white focus-within:shadow-xl focus-within:shadow-emerald-900/[0.08]"
                >
                  <div className="relative aspect-square bg-[#f1f3f4]">
                    {hasDiscount ? (
                      <span className="absolute left-2 top-2 z-10 rounded-full bg-[#d9f0d9] px-2 py-0.5 text-[10px] font-semibold text-[#2f7d32]">
                        Save Rs {discountValue}
                      </span>
                    ) : null}
                    <Link to={`/products/${encodeURIComponent(p._id)}`} className="block h-full w-full">
                      {img ? (
                        <img src={img} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <img src={DUMMY_PRODUCT_IMAGE} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
                      )}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        void addToCart({
                          id: p._id,
                          slug: p._id,
                          name: p.name,
                          image: img || DUMMY_PRODUCT_IMAGE,
                          price: Number(p.price ?? 0),
                          mrp: p.mrp ?? null,
                        });
                      }}
                      className="absolute bottom-3 left-3 right-3 rounded-md bg-[#f57a20] px-3 py-2 text-center text-sm font-semibold text-white opacity-0 shadow-sm transition duration-200 hover:bg-[#e96c11] group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      Add to cart
                    </button>
                  </div>
                  <Link to={`/products/${encodeURIComponent(p._id)}`} className="flex min-w-0 flex-1 flex-col items-center gap-1 bg-white px-3 pb-3 pt-2 text-center">
                    <h3 className="line-clamp-2 min-h-[2.6rem] text-xs font-semibold text-slate-900 sm:text-sm">{p.name}</h3>
                    <div className="flex flex-wrap items-center justify-center gap-1">
                      <span className="text-sm font-semibold text-slate-900">From Rs {p.price}</span>
                      {hasDiscount ? <span className="text-[11px] text-slate-400 line-through">Rs {p.mrp}</span> : null}
                    </div>
                    <div className="flex items-center justify-center gap-1 text-[11px] text-slate-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>{Number(p.ratingAverage ?? 0).toFixed(1)}</span>
                      <span className="text-slate-400">({p.reviewCount ?? 0})</span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
        {!searchQuery.trim() && selectedTypes.length === 0 && totalPages > 1 && (
          <div className="mt-8 flex min-w-0 flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 disabled:opacity-50"
            >
              Prev
            </button>
            <span className="px-2 text-xs text-slate-500 sm:text-sm">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {showFilters ? (
        <div className="fixed inset-0 z-40">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setShowFilters(false)}
            className="absolute inset-0 bg-black/35"
          />
          <aside className="absolute left-0 top-0 h-full w-full max-w-xs border-r border-slate-200 bg-white shadow-xl sm:max-w-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="text-base font-semibold text-slate-900">Filter Products</h2>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="rounded-md p-1 text-slate-600 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="h-[calc(100%-57px)] overflow-y-auto p-4">
              <div className="min-w-0">
                <label className="mb-1 block text-sm font-medium text-slate-700">Search</label>
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search product..."
                  className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-emerald-200 focus:ring"
                />
              </div>
              <div className="mt-5 min-w-0">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-700">Product type</p>
                  <button
                    type="button"
                    onClick={() => setSelectedTypes([])}
                    className="text-xs text-slate-500 underline"
                  >
                    Reset
                  </button>
                </div>
                <div className="space-y-2">
                  {productTypes.map((type) => {
                    const checked = selectedTypes.includes(type);
                    return (
                      <label key={type} className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedTypes((prev) =>
                              prev.includes(type) ? prev.filter((x) => x !== type) : [...prev, type],
                            )
                          }
                          className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-500"
                        />
                        <span className="truncate">{type}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedTypes([]);
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear filters
                </button>
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-800"
                >
                  Apply
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}

