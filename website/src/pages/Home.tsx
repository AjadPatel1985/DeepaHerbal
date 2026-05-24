import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Sparkles, Star } from "lucide-react";
import { Link } from "react-router-dom";

import { apiOrigin } from "../config/api";
import { projectName } from "../constants/branding";
import { useCart } from "../contexts/CartContext";
import { getWebsiteBlogs, type WebsiteBlogPost } from "../services/storefront/blogService";
import { getWebsiteHeroSlides, type WebsiteHeroSlide } from "../services/storefront/heroService";
import { blogListPreviewText } from "../utils/blogPreview";
import { formatBlogTagsLine } from "../utils/blogTags";
import { formatBlogPublishedDate } from "../utils/formatBlogDate";
import { ProductCardImage } from "../components/storefront/ProductCardImage";
import { getWebsiteProducts, getRecentPublicReviews, type WebsiteHomeReviewItem, type WebsiteProductItem } from "../services/storefront/productCatalogService";
import { Seo } from "../seo/Seo";

function productImageUrl(path?: string) {
  if (!path?.trim()) return "";
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

function blogImageUrl(path?: string | null) {
  if (!path?.trim()) return "";
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

type HomeHeroSlide = {
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
};

function heroSlideImageUrl(src: string) {
  const s = src.trim();
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  if (s.startsWith("/images/")) return s;
  if (s.startsWith("/uploads/")) return `${apiOrigin()}${s}`;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

function normalizeHeroSlides(rows: WebsiteHeroSlide[]): HomeHeroSlide[] {
  return rows
    .filter((r) => r.image?.trim() && r.ctaHref?.trim())
    .map((r) => ({
      image: r.image.trim(),
      imageAlt: (r.imageAlt ?? "").trim() || "Hero banner",
      ctaLabel: (r.ctaLabel ?? "Order now").trim() || "Order now",
      ctaHref: r.ctaHref.trim(),
    }));
}

const HERO_CTA_CLASS =
  "inline-flex min-h-[52px] min-w-[200px] items-center justify-center rounded-full bg-amber-500 px-10 text-sm font-bold uppercase tracking-wide text-[#1a3c34] shadow-lg shadow-amber-900/30 transition hover:bg-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950/40 sm:text-base";

function HeroCtaLink({ href, children }: { href: string; children: React.ReactNode }) {
  const external = href.startsWith("http://") || href.startsWith("https://");
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={HERO_CTA_CLASS}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={HERO_CTA_CLASS}>
      {children}
    </Link>
  );
}

function Stars({ value }: { value: number }) {
  const n = Math.round(Math.min(5, Math.max(0, value)));
  return (
    <div className="flex gap-0.5 text-amber-400" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < n ? "fill-current" : "text-slate-200"}`} />
      ))}
    </div>
  );
}

export function HomePage() {
  const { addToCart } = useCart();
  const [heroSlides, setHeroSlides] = useState<HomeHeroSlide[]>([]);
  const [heroIdx, setHeroIdx] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [products, setProducts] = useState<WebsiteProductItem[]>([]);
  const [blogs, setBlogs] = useState<WebsiteBlogPost[]>([]);
  const [customerReviews, setCustomerReviews] = useState<WebsiteHomeReviewItem[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [blogsLoading, setBlogsLoading] = useState(true);
  const [customerReviewsLoading, setCustomerReviewsLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const res = await getWebsiteProducts({ page: 1, limit: 10 });
      setProducts(res.products);
    } catch {
      setProducts([]);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const loadBlogs = useCallback(async () => {
    setBlogsLoading(true);
    try {
      const res = await getWebsiteBlogs({ page: 1, limit: 3 });
      setBlogs(res.posts);
    } catch {
      setBlogs([]);
    } finally {
      setBlogsLoading(false);
    }
  }, []);

  const loadCustomerReviews = useCallback(async () => {
    setCustomerReviewsLoading(true);
    try {
      const { reviews } = await getRecentPublicReviews({ limit: 10 });
      setCustomerReviews(reviews);
      setTestimonialIdx(0);
    } catch {
      setCustomerReviews([]);
      setTestimonialIdx(0);
    } finally {
      setCustomerReviewsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    void loadBlogs();
  }, [loadBlogs]);

  useEffect(() => {
    void loadCustomerReviews();
  }, [loadCustomerReviews]);

  useEffect(() => {
    let cancelled = false;
    void getWebsiteHeroSlides().then((rows) => {
      if (cancelled) return;
      setHeroSlides(normalizeHeroSlides(rows));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setHeroIdx((i) => {
      const len = heroSlides.length;
      if (len <= 0) return 0;
      return i % len;
    });
  }, [heroSlides.length]);

  useEffect(() => {
    const len = heroSlides.length;
    if (len <= 1) return;
    const id = window.setInterval(() => {
      setHeroIdx((i) => (i + 1) % len);
    }, 7000);
    return () => window.clearInterval(id);
  }, [heroSlides.length]);

  useEffect(() => {
    if (customerReviews.length <= 1) return;
    const id = window.setInterval(() => {
      setTestimonialIdx((i) => (i + 1) % customerReviews.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [customerReviews.length]);

  const reviewCount = customerReviews.length;
  const safeReviewIdx = reviewCount > 0 ? testimonialIdx % reviewCount : 0;
  const activeReview = reviewCount > 0 ? customerReviews[safeReviewIdx] : null;

  const heroLen = heroSlides.length;
  const heroSlide = heroLen > 0 ? heroSlides[heroIdx % heroLen] : null;

  return (
    <div className="min-w-0 bg-[#faf9f6]">
      <Seo
        title="Home"
        description={`Shop trusted herbal and Ayurvedic wellness at ${projectName}. Best sellers, customer stories, and wellness tips—all in one place.`}
      />

      {/* Promo strip */}
      <div className="bg-[#1a3c34] px-4 py-2.5 text-center text-xs font-medium text-emerald-50 sm:text-sm">
        Free shipping on orders above ₹999 · Secure checkout · Authentic formulations
      </div>

      {heroSlide ? (
        <section
          className="relative isolate min-h-[min(52vh,480px)] w-full overflow-hidden border-b border-black/10 sm:min-h-[min(54vh,520px)] lg:min-h-[min(56vh,560px)]"
          aria-roledescription="carousel"
          aria-label="Featured promotions"
        >
          <div className="absolute inset-0" aria-hidden>
            <img
              src={heroSlideImageUrl(heroSlide.image)}
              alt={heroSlide.imageAlt}
              sizes="100vw"
              className="h-full w-full object-cover object-center transition duration-700 ease-out"
              key={heroSlide.image}
              decoding="async"
              fetchPriority={heroIdx === 0 ? "high" : "auto"}
            />
          </div>
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10 transition-opacity duration-700"
            aria-hidden
          />

          <button
            type="button"
            className="absolute left-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/35 text-white shadow-lg backdrop-blur-sm transition hover:bg-slate-900/55 md:flex sm:left-4 sm:h-12 sm:w-12 lg:left-6"
            aria-label="Previous slide"
            onClick={() =>
              setHeroIdx((i) => (i - 1 + heroSlides.length) % Math.max(1, heroSlides.length))
            }
          >
            <ChevronLeft className="h-6 w-6" strokeWidth={2} />
          </button>
          <button
            type="button"
            className="absolute right-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/35 text-white shadow-lg backdrop-blur-sm transition hover:bg-slate-900/55 md:flex sm:right-4 sm:h-12 sm:w-12 lg:right-6"
            aria-label="Next slide"
            onClick={() => setHeroIdx((i) => (i + 1) % Math.max(1, heroSlides.length))}
          >
            <ChevronRight className="h-6 w-6" strokeWidth={2} />
          </button>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex min-h-[min(52vh,480px)] flex-col justify-end pb-24 sm:min-h-[min(54vh,520px)] sm:pb-28 lg:min-h-[min(56vh,560px)]">
            <div className="pointer-events-auto flex justify-center px-4 pb-2 sm:px-8 lg:px-12">
              <HeroCtaLink href={heroSlide.ctaHref}>{heroSlide.ctaLabel}</HeroCtaLink>
            </div>
          </div>

          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2 sm:bottom-6 sm:gap-2.5">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === heroIdx}
                onClick={() => setHeroIdx(i)}
                className={`h-1 rounded-sm transition-all sm:h-1.5 ${
                  i === heroIdx ? "w-10 bg-white shadow sm:w-12" : "w-6 bg-white/45 hover:bg-white/70 sm:w-8"
                }`}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Best sellers */}
      <section className="border-b border-slate-200/80 bg-[#f7f7f7] py-10 sm:py-14">
        <div className="mx-auto min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">Shop</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1a3c34] sm:text-3xl">Our best sellers</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
              Popular picks from our catalog—add to cart or open a product to learn more.
            </p>
          </div>

          <div className="mt-8 min-w-0">
            {productsLoading ? (
              <div className="flex justify-center py-12 text-sm text-slate-500">Loading products…</div>
            ) : products.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No products available yet. Check back soon.</p>
            ) : (
              <div className="flex min-w-0 gap-3 overflow-x-auto pb-4 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory sm:gap-3 md:gap-4">
                {products.map((p) => {
                  const imgSrc = productImageUrl(p.images?.[0]);
                  const hasDiscount = p.mrp != null && Number(p.mrp) > Number(p.price);
                  const discountValue = hasDiscount ? Math.max(0, Math.round(Number(p.mrp) - Number(p.price))) : 0;
                  return (
                    <article
                      key={p._id}
                      className="group flex w-[min(220px,calc(50vw-1.25rem))] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-slate-200 bg-[#f4f5f6] shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-500/70 hover:bg-white hover:shadow-xl hover:shadow-emerald-900/[0.08] focus-within:-translate-y-1 focus-within:border-emerald-500/70 focus-within:bg-white focus-within:shadow-xl focus-within:shadow-emerald-900/[0.08] sm:w-[200px] md:w-[220px]"
                    >
                      <div className="relative">
                        {hasDiscount ? (
                          <span className="absolute left-2 top-2 z-10 rounded-full bg-[#d9f0d9] px-2 py-0.5 text-[10px] font-semibold text-[#2f7d32]">
                            Save Rs {discountValue}
                          </span>
                        ) : null}
                        <Link to={`/products/${encodeURIComponent(p._id)}`} className="block">
                          {imgSrc ? (
                            <ProductCardImage src={imgSrc} alt={p.name} />
                          ) : (
                            <div className="relative aspect-square bg-slate-200/90">
                              <span className="sr-only">No product image</span>
                            </div>
                          )}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            void addToCart(
                              {
                                id: p._id,
                                slug: p._id,
                                name: p.name,
                                image: imgSrc || "",
                                price: Number(p.price ?? 0),
                                mrp: p.mrp ?? null,
                              },
                              1,
                            )
                          }
                          className="absolute bottom-3 left-3 right-3 rounded-md bg-[#f57a20] px-3 py-2 text-center text-sm font-semibold text-white opacity-0 shadow-sm transition duration-200 hover:bg-[#e96c11] group-hover:opacity-100 group-focus-within:opacity-100"
                        >
                          Add to cart
                        </button>
                      </div>
                      <Link
                        to={`/products/${encodeURIComponent(p._id)}`}
                        className="flex min-w-0 flex-1 flex-col items-center gap-1 bg-white px-3 pb-3 pt-2 text-center"
                      >
                        <h3 className="line-clamp-2 min-h-[2.6rem] text-xs font-semibold text-slate-900 sm:text-sm">{p.name}</h3>
                        <div className="flex flex-wrap items-center justify-center gap-1">
                          <span className="text-sm font-semibold text-slate-900">From Rs {p.price}</span>
                          {hasDiscount ? <span className="text-[11px] text-slate-400 line-through">Rs {p.mrp}</span> : null}
                        </div>
                        <div className="flex items-center justify-center gap-1 text-[11px] text-slate-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden />
                          <span>{Number(p.ratingAverage ?? 0).toFixed(1)}</span>
                          <span className="text-slate-400">({p.reviewCount ?? 0})</span>
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              to="/products"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-[#1a3c34] bg-transparent px-8 text-sm font-semibold text-[#1a3c34] transition hover:bg-[#1a3c34] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a3c34] focus-visible:ring-offset-2"
            >
              View more
            </Link>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="border-b border-slate-200/80 bg-white py-10 sm:py-14">
        <div className="mx-auto min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">Reviews</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1a3c34] sm:text-3xl">From our customers</h2>
          </div>
          <div className="mx-auto mt-10 max-w-2xl">
            {customerReviewsLoading ? (
              <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-emerald-50/80 to-white p-10 text-center text-sm text-slate-500 shadow-inner ring-1 ring-emerald-100/50">
                Loading reviews…
              </div>
            ) : !activeReview ? (
              <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-10 text-center text-sm text-slate-600 ring-1 ring-slate-100">
                Customer reviews will appear here after shoppers leave feedback on their orders.
              </div>
            ) : (
              <>
                <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br from-emerald-50/80 to-white p-6 shadow-inner ring-1 ring-emerald-100/50 sm:p-8">
                  <Quote className="absolute right-4 top-4 h-10 w-10 text-emerald-200/80" aria-hidden />
                  <blockquote className="relative text-center">
                    <p className="text-pretty text-base font-medium leading-relaxed text-slate-800 line-clamp-6 sm:text-lg sm:line-clamp-8">
                      “{activeReview.comment}”
                    </p>
                    <footer className="mt-6">
                      <Stars value={activeReview.rating} />
                      <p className="mt-3 text-sm font-semibold text-[#1a3c34]">{activeReview.user?.name ?? "Customer"}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Verified purchase
                        {activeReview.product?.slug && activeReview.product?.name ? (
                          <>
                            {" · "}
                            <Link
                              to={`/products/${encodeURIComponent(activeReview.product.slug)}`}
                              className="font-medium text-emerald-700 underline-offset-2 hover:text-emerald-800 hover:underline"
                            >
                              {activeReview.product.name}
                            </Link>
                          </>
                        ) : null}
                      </p>
                    </footer>
                  </blockquote>
                </div>
                {customerReviews.length > 1 ? (
                  <div className="mt-6 flex justify-center gap-2">
                    {customerReviews.map((r, i) => (
                      <button
                        key={r._id}
                        type="button"
                        aria-label={`Show review ${i + 1}`}
                        aria-current={i === safeReviewIdx}
                        onClick={() => setTestimonialIdx(i)}
                        className={`h-2.5 rounded-full transition-all ${
                          i === safeReviewIdx ? "w-8 bg-[#1a3c34]" : "w-2.5 bg-slate-300 hover:bg-slate-400"
                        }`}
                      />
                    ))}
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Blog */}
      <section className="bg-gradient-to-b from-white to-[#f0f4f1] py-10 sm:py-14">
        <div className="mx-auto min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">Reading room</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1a3c34] sm:text-3xl">Wellness reads</h2>
              <p className="mt-1 text-sm text-slate-600">
                Honest guides on herbs, daily rituals, and natural care—practical ideas you can try this week.
              </p>
            </div>
            <Link
              to="/blogs"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-[#1a3c34]/20 px-5 py-2.5 text-sm font-semibold text-[#1a3c34] transition hover:border-[#1a3c34]/40 hover:bg-white"
            >
              View all articles
              <Sparkles className="h-4 w-4 text-amber-600" aria-hidden />
            </Link>
          </div>

          {blogsLoading ? (
            <div className="mt-10 flex justify-center py-8 text-sm text-slate-500">Loading articles…</div>
          ) : blogs.length === 0 ? (
            <p className="mt-10 py-8 text-center text-sm text-slate-500">No articles yet. Visit the blog soon.</p>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
              {blogs.map((post) => {
                const coverSrc = blogImageUrl(post.coverImage);
                return (
                <article
                  key={post._id}
                  className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm ring-1 ring-slate-100/80 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <Link to={`/blogs/${encodeURIComponent(post.slug)}`} className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                    {coverSrc ? (
                      <img
                        src={coverSrc}
                        alt={(post.coverImageAlt ?? "").trim() || post.title}
                        className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                        loading="lazy"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-slate-200/90" aria-hidden>
                        <span className="sr-only">No cover image</span>
                      </div>
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col p-5">
                    <p className="flex min-w-0 flex-nowrap items-center gap-x-2 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                      <span className="min-w-0 truncate">{formatBlogTagsLine(post.tags)}</span>
                      <span className="shrink-0 font-normal text-slate-300" aria-hidden>
                        |
                      </span>
                      <time
                        className="shrink-0 font-medium normal-case tracking-normal text-slate-500"
                        dateTime={post.publishedAt}
                      >
                        {formatBlogPublishedDate(post.publishedAt)}
                      </time>
                    </p>
                    <h3 className="mt-2 line-clamp-2 font-serif text-lg font-semibold text-[#1a3c34]">
                      <Link to={`/blogs/${encodeURIComponent(post.slug)}`} className="hover:text-emerald-800">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                      {blogListPreviewText(post)}
                    </p>
                    <Link
                      to={`/blogs/${encodeURIComponent(post.slug)}`}
                      className="mt-4 inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      Read more →
                    </Link>
                  </div>
                </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
