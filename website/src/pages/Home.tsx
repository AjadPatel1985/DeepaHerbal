import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Droplet,
  Play,
  Quote,
  Sparkles,
  Star,
} from "lucide-react";
import { Link } from "react-router-dom";

import { apiOrigin } from "../config/api";
import { logoMarkSrc, projectName } from "../constants/branding";
import { useCart } from "../contexts/CartContext";
import { getWebsiteBlogs, type WebsiteBlogPost } from "../services/storefront/blogService";
import { getWebsiteProducts, type WebsiteProductItem } from "../services/storefront/productCatalogService";
import { Seo } from "../seo/Seo";

const DUMMY_PRODUCT_IMAGE = "/images/products/powder.svg";

const DUMMY_BLOG_IMAGE = "/images/blog/cover-1.svg";

function productImageUrl(path?: string) {
  if (!path?.trim()) return DUMMY_PRODUCT_IMAGE;
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

function blogImageUrl(path?: string | null) {
  if (!path?.trim()) return DUMMY_BLOG_IMAGE;
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

type HeroSlide = {
  trustLine: string;
  headline: string;
  proofLead: string;
  proofBox: string;
  sealTop: string;
  sealBottom: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
  /** Readability wash over the full-bleed photo */
  overlayClass: string;
  /** Where copy sits: left / center / right over the banner */
  align: "left" | "center" | "right";
  /** Primary pill CTA */
  ctaBtnClass: string;
};

/** Full-width hero art under `public/images/hero/` (PNG). */
const HERO_SLIDES: HeroSlide[] = [
  {
    trustLine: "Balance, energy & peace of mind",
    headline: "AYURVEDA & HERBAL WELLNESS",
    proofLead: "crafted with",
    proofBox: "TRADITIONAL WISDOM",
    sealTop: "PURE",
    sealBottom: "SOURCE",
    ctaLabel: "Order now",
    ctaHref: "/products",
    image: "/images/hero/banner-ayurveda-spiritual.png",
    imageAlt: "Illustration of meditation, herbs, and Ayurvedic symbols",
    overlayClass: "bg-gradient-to-r from-black/75 via-black/45 to-black/10 sm:from-black/70 sm:via-black/35",
    align: "left",
    ctaBtnClass:
      "bg-amber-500 shadow-amber-900/30 hover:bg-amber-400 focus-visible:ring-amber-400",
  },
  {
    trustLine: "Fresh, organic & energising",
    headline: "MATCHA & GREEN WELLNESS",
    proofLead: "sip the",
    proofBox: "NATURAL GOODNESS",
    sealTop: "CLEAN",
    sealBottom: "LABELS",
    ctaLabel: "Shop teas & powders",
    ctaHref: "/products",
    image: "/images/hero/banner-matcha-wellness.png",
    imageAlt: "Matcha tea and green leaves on a teal gradient background",
    overlayClass:
      "bg-gradient-to-r from-emerald-950/55 via-emerald-950/25 to-transparent sm:bg-gradient-to-b sm:from-black/40 sm:via-transparent sm:to-black/50",
    align: "center",
    ctaBtnClass:
      "bg-amber-500 shadow-amber-900/30 hover:bg-amber-400 focus-visible:ring-amber-400",
  },
  {
    trustLine: "Loose herbs, teas & blends",
    headline: "BOTANICALS YOU CAN TRUST",
    proofLead: "picked for",
    proofBox: "EVERYDAY RITUALS",
    sealTop: "SMALL",
    sealBottom: "BATCH",
    ctaLabel: "Explore catalog",
    ctaHref: "/products",
    image: "/images/hero/banner-herbal-tea-dark.png",
    imageAlt: "Herbal tea in white bowls with fern on a dark stone surface",
    overlayClass: "bg-gradient-to-l from-black/80 via-black/45 to-transparent sm:from-black/75 sm:via-black/40",
    align: "right",
    ctaBtnClass:
      "bg-amber-500 shadow-amber-900/30 hover:bg-amber-400 focus-visible:ring-amber-400",
  },
];

type WatchItem = {
  id: string;
  title: string;
  thumb: string;
  shopHref: string;
};

const WATCH_SHOP_ITEMS: WatchItem[] = [
  {
    id: "1",
    title: "Morning rituals for gut health",
    thumb: "/images/watch/thumb-1.svg",
    shopHref: "/products",
  },
  {
    id: "2",
    title: "Herbal teas we love",
    thumb: "/images/watch/thumb-2.svg",
    shopHref: "/products",
  },
  {
    id: "3",
    title: "Ayurveda at home",
    thumb: "/images/watch/thumb-3.svg",
    shopHref: "/products",
  },
  {
    id: "4",
    title: "Natural skincare picks",
    thumb: "/images/watch/thumb-4.svg",
    shopHref: "/products",
  },
];

type Testimonial = {
  quote: string;
  name: string;
  role: string;
  rating: number;
};

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "The quality is excellent and delivery was quick. I have made {projectName} my go-to for family wellness.",
    name: "Priya S.",
    role: "Verified customer",
    rating: 5,
  },
  {
    quote: "Clear ingredients and honest pricing. Support answered all my questions before I placed my first order.",
    name: "Rahul M.",
    role: "Verified customer",
    rating: 5,
  },
  {
    quote: "Love the herbal range—gentle on the stomach and easy to work into a busy schedule.",
    name: "Anita K.",
    role: "Verified customer",
    rating: 5,
  },
  {
    quote: "Finally a store I trust for Ayurvedic products online. Packaging was neat and products were fresh.",
    name: "Vikram D.",
    role: "Verified customer",
    rating: 5,
  },
].map((t) => ({
  ...t,
  quote: t.quote.replace("{projectName}", projectName),
}));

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
  const [heroIdx, setHeroIdx] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [products, setProducts] = useState<WebsiteProductItem[]>([]);
  const [blogs, setBlogs] = useState<WebsiteBlogPost[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [blogsLoading, setBlogsLoading] = useState(true);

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

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    void loadBlogs();
  }, [loadBlogs]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, []);

  const slide = HERO_SLIDES[heroIdx];
  const testimonial = TESTIMONIALS[testimonialIdx];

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

      {/* 1. Hero — full-bleed image slider */}
      <section
        className="relative isolate min-h-[min(70vh,720px)] w-full overflow-hidden border-b border-black/10 sm:min-h-[min(74vh,780px)] lg:min-h-[min(78vh,860px)]"
        aria-roledescription="carousel"
        aria-label="Featured promotions"
      >
        <div className="absolute inset-0" aria-hidden>
          <img
            src={slide.image}
            alt={slide.imageAlt}
            sizes="100vw"
            className="h-full w-full object-cover object-center transition duration-700 ease-out"
            key={slide.image}
            decoding="async"
            fetchPriority={heroIdx === 0 ? "high" : "auto"}
          />
        </div>
        <div className={`absolute inset-0 transition-opacity duration-700 ${slide.overlayClass}`} aria-hidden />

        <button
          type="button"
          className="absolute left-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/35 text-white shadow-lg backdrop-blur-sm transition hover:bg-slate-900/55 md:flex sm:left-4 sm:h-12 sm:w-12 lg:left-6"
          aria-label="Previous slide"
          onClick={() => setHeroIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
        >
          <ChevronLeft className="h-6 w-6" strokeWidth={2} />
        </button>
        <button
          type="button"
          className="absolute right-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/35 text-white shadow-lg backdrop-blur-sm transition hover:bg-slate-900/55 md:flex sm:right-4 sm:h-12 sm:w-12 lg:right-6"
          aria-label="Next slide"
          onClick={() => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length)}
        >
          <ChevronRight className="h-6 w-6" strokeWidth={2} />
        </button>

        <div
          className={`relative z-10 mx-auto flex min-h-[min(70vh,720px)] w-full max-w-[100rem] items-center px-4 py-16 pb-24 sm:min-h-[min(74vh,780px)] sm:px-8 sm:py-20 sm:pb-28 lg:min-h-[min(78vh,860px)] lg:px-12 xl:px-16 ${
            slide.align === "right"
              ? "justify-end"
              : slide.align === "center"
                ? "justify-center"
                : "justify-start"
          }`}
        >
          <div
            className={`w-full max-w-xl rounded-2xl border border-white/10 bg-black/20 px-5 py-6 shadow-2xl shadow-black/20 backdrop-blur-md sm:px-7 sm:py-8 ${
              slide.align === "right"
                ? "text-right"
                : slide.align === "center"
                  ? "mx-auto text-center"
                  : "text-left"
            }`}
          >
            <div
              className={`mb-5 flex flex-wrap items-center gap-2.5 ${
                slide.align === "right"
                  ? "justify-end"
                  : slide.align === "center"
                    ? "justify-center"
                    : "justify-start"
              }`}
            >
              <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-2 py-1.5 ring-1 ring-white/25">
                <img src={logoMarkSrc} alt="" className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" width={40} height={40} />
                <span className="font-serif text-left text-sm font-semibold leading-tight text-white drop-shadow-sm sm:text-base">
                  {projectName}
                  <span className="mt-0.5 block text-[11px] font-normal tracking-wide text-emerald-100/90 sm:text-xs">
                    Herbal &amp; Ayurveda
                  </span>
                </span>
              </div>
            </div>

            <p className="font-serif text-base font-medium text-emerald-50/95 drop-shadow-sm sm:text-lg">{slide.trustLine}</p>

            <h1 className="mt-3 max-w-xl text-pretty break-words font-sans text-[clamp(1.65rem,5vw,3.25rem)] font-bold uppercase leading-[0.98] tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.75)] sm:mt-4">
              {slide.headline}
            </h1>

            <div
              className={`mt-6 flex max-w-lg flex-wrap items-center gap-3 sm:mt-8 sm:gap-4 ${
                slide.align === "right"
                  ? "ml-auto justify-end"
                  : slide.align === "center"
                    ? "mx-auto justify-center"
                    : "justify-start"
              }`}
            >
              <span className="text-sm font-medium text-emerald-50/95 drop-shadow sm:text-base">{slide.proofLead}</span>
              <span className="rounded-md border-2 border-dashed border-amber-200/90 bg-black/15 px-3 py-2 text-xs font-bold uppercase tracking-wide text-amber-100 sm:px-4 sm:text-sm">
                {slide.proofBox}
              </span>
              <div
                className="flex h-[5.25rem] w-[5.25rem] shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-amber-200/90 bg-black/20 text-center text-amber-50 shadow-sm backdrop-blur-sm sm:h-[5.75rem] sm:w-[5.75rem]"
                aria-hidden
              >
                <span className="text-[9px] font-bold uppercase leading-tight sm:text-[10px]">{slide.sealTop}</span>
                <Droplet className="my-0.5 h-5 w-5 fill-amber-200 opacity-95 sm:h-6 sm:w-6" />
                <span className="text-[9px] font-bold uppercase leading-tight sm:text-[10px]">{slide.sealBottom}</span>
              </div>
            </div>

            <div
              className={`mt-8 flex sm:mt-10 ${
                slide.align === "right" ? "justify-end" : slide.align === "center" ? "justify-center" : "justify-start"
              }`}
            >
              <Link
                to={slide.ctaHref}
                className={`inline-flex min-h-[52px] min-w-[200px] items-center justify-center rounded-full px-10 text-sm font-bold uppercase tracking-wide text-[#1a3c34] shadow-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950/40 sm:text-base ${slide.ctaBtnClass}`}
              >
                {slide.ctaLabel}
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2 sm:bottom-6 sm:gap-2.5">
          {HERO_SLIDES.map((_, i) => (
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

      {/* 2. Product slider — best sellers (same card style as /products) */}
      <section className="border-b border-slate-200/80 bg-[#f7f7f7] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
                  const img = productImageUrl(p.images?.[0]);
                  const imgSrc = img || DUMMY_PRODUCT_IMAGE;
                  const hasDiscount = p.mrp != null && Number(p.mrp) > Number(p.price);
                  const discountValue = hasDiscount ? Math.max(0, Math.round(Number(p.mrp) - Number(p.price))) : 0;
                  return (
                    <article
                      key={p._id}
                      className="group flex w-[min(220px,calc(50vw-1.25rem))] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-slate-200 bg-[#f4f5f6] shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-500/70 hover:bg-white hover:shadow-xl hover:shadow-emerald-900/[0.08] focus-within:-translate-y-1 focus-within:border-emerald-500/70 focus-within:bg-white focus-within:shadow-xl focus-within:shadow-emerald-900/[0.08] sm:w-[200px] md:w-[220px]"
                    >
                      <div className="relative aspect-square bg-[#f1f3f4]">
                        {hasDiscount ? (
                          <span className="absolute left-2 top-2 z-10 rounded-full bg-[#d9f0d9] px-2 py-0.5 text-[10px] font-semibold text-[#2f7d32]">
                            Save Rs {discountValue}
                          </span>
                        ) : null}
                        <Link to={`/products/${encodeURIComponent(p._id)}`} className="block h-full w-full">
                          <img src={imgSrc} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            void addToCart(
                              {
                                id: p._id,
                                slug: p._id,
                                name: p.name,
                                image: imgSrc,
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

      {/* 3. Watch & Shop */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-[#f4f7f5] to-white py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">Video</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1a3c34] sm:text-3xl">Watch &amp; shop</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
              Short clips with tips and product highlights—tap Shop to explore the catalog.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-4">
            {WATCH_SHOP_ITEMS.map((item) => (
              <Link
                key={item.id}
                to={item.shopHref}
                className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-[#1a3c34] shadow-md ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative aspect-[9/16] w-full overflow-hidden">
                  <img
                    src={item.thumb}
                    alt={item.title}
                    className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-105 group-hover:opacity-100"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#1a3c34] shadow-lg ring-2 ring-white/50">
                    <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden />
                  </span>
                  <span className="sr-only">Play video: {item.title}</span>
                </div>
                <div className="min-w-0 p-3">
                  <p className="line-clamp-2 text-left text-xs font-medium leading-snug text-white sm:text-sm">
                    {item.title}
                  </p>
                  <span className="mt-2 inline-flex rounded-full bg-amber-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                    Shop
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. From our customers */}
      <section className="border-b border-slate-200/80 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">Reviews</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1a3c34] sm:text-3xl">From our customers</h2>
          </div>
          <div className="mx-auto mt-10 max-w-2xl">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br from-emerald-50/80 to-white p-6 shadow-inner ring-1 ring-emerald-100/50 sm:p-8">
              <Quote className="absolute right-4 top-4 h-10 w-10 text-emerald-200/80" aria-hidden />
              <blockquote className="relative text-center">
                <p className="text-pretty text-base font-medium leading-relaxed text-slate-800 sm:text-lg">
                  “{testimonial.quote}”
                </p>
                <footer className="mt-6">
                  <Stars value={testimonial.rating} />
                  <p className="mt-3 text-sm font-semibold text-[#1a3c34]">{testimonial.name}</p>
                  <p className="text-xs text-slate-500">{testimonial.role}</p>
                </footer>
              </blockquote>
            </div>
            <div className="mt-6 flex justify-center gap-2">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show testimonial ${i + 1}`}
                  aria-current={i === testimonialIdx}
                  onClick={() => setTestimonialIdx(i)}
                  className={`h-2.5 rounded-full transition-all ${
                    i === testimonialIdx ? "w-8 bg-[#1a3c34]" : "w-2.5 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. From the blog */}
      <section className="bg-gradient-to-b from-white to-[#f0f4f1] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">Journal</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1a3c34] sm:text-3xl">From the blog</h2>
              <p className="mt-1 text-sm text-slate-600">Wellness tips and product education from our team.</p>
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
              {blogs.map((post) => (
                <article
                  key={post._id}
                  className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm ring-1 ring-slate-100/80 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <Link to={`/blogs/${encodeURIComponent(post.slug)}`} className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                    <img
                      src={blogImageUrl(post.coverImage)}
                      alt={(post.coverImageAlt ?? "").trim() || post.title}
                      className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                      loading="lazy"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                      {post.tags?.[0] || "Wellness"}
                    </p>
                    <h3 className="mt-2 line-clamp-2 font-serif text-lg font-semibold text-[#1a3c34]">
                      <Link to={`/blogs/${encodeURIComponent(post.slug)}`} className="hover:text-emerald-800">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                      {post.excerpt?.trim() || "Read the full article for tips and guidance."}
                    </p>
                    <Link
                      to={`/blogs/${encodeURIComponent(post.slug)}`}
                      className="mt-4 inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      Read more →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
