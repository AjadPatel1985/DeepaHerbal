import { useEffect, useMemo, useState } from "react";
import { Leaf, ShieldCheck, Star, Truck } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { apiOrigin } from "../config/api";
import { useCart } from "../contexts/CartContext";
import {
  getWebsiteProductById,
  getWebsiteProductBySlug,
  getWebsiteProductReviews,
  type WebsiteProductDetail,
  type WebsiteReviewItem,
} from "../services/storefront/productCatalogService";

const REVIEWS_PER_PAGE = 10;

/** Neutral placeholder when a product has no gallery image (not product-specific dummy content). */
const MISSING_PRODUCT_IMAGE =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect fill="#f1f3f4" width="100%" height="100%"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="14">No image</text></svg>',
  );

function imageUrl(path?: string): string {
  if (!path?.trim()) return MISSING_PRODUCT_IMAGE;
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

function formatDate(value?: string) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString();
}

function stripScriptTags(html: string): string {
  return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
}

function ProductDescriptionBlock({ text }: { text: string }) {
  const raw = text?.trim() ?? "";
  if (!raw) {
    return <p className="mt-2 text-sm text-slate-500">No additional description available for this product.</p>;
  }
  const looksLikeHtml = /<[a-z][\s\S]*>/i.test(raw);
  if (looksLikeHtml) {
    return (
      <div
        className="product-description-html mt-2 max-w-none text-sm leading-6 text-slate-700 [&_h1]:mb-2 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-1 [&_h3]:text-base [&_h3]:font-semibold [&_p]:mb-2 [&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:my-0.5 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-200 [&_blockquote]:pl-3 [&_blockquote]:italic [&_a]:text-emerald-700 [&_a]:underline"
        dangerouslySetInnerHTML={{ __html: stripScriptTags(raw) }}
      />
    );
  }
  return <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{raw}</p>;
}

export function ProductDetailPage() {
  const navigate = useNavigate();
  const { addToCart, replaceCartWithItem } = useCart();
  const { productId = "" } = useParams();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<WebsiteProductDetail | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviews, setReviews] = useState<WebsiteReviewItem[]>([]);
  const [reviewsTotal, setReviewsTotal] = useState(0);
  const [reviewsTotalPages, setReviewsTotalPages] = useState(1);
  const [reviewsPage, setReviewsPage] = useState(1);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setReviewsPage(1);
  }, [productId]);

  useEffect(() => {
    setSelectedImage(0);
    setQuantity(1);
  }, [product?._id]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setLoading(true);
      try {
        const productRes = await getWebsiteProductById(productId);
        if (!active) return;
        setProduct(productRes?._id ? productRes : null);
      } catch {
        try {
          const productRes = await getWebsiteProductBySlug(productId);
          if (!active) return;
          setProduct(productRes?._id ? productRes : null);
        } catch {
          if (!active) return;
          setProduct(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [productId]);

  /** Paginated reviews from `/reviews/product/:id` (10 per page). */
  useEffect(() => {
    const pid = product?._id;
    if (!pid) {
      setReviews([]);
      setReviewsTotal(0);
      setReviewsTotalPages(1);
      return;
    }

    let cancelled = false;
    setReviewsLoading(true);

    void (async () => {
      try {
        const reviewsRes = await getWebsiteProductReviews(pid, {
          page: reviewsPage,
          limit: REVIEWS_PER_PAGE,
        });
        if (cancelled) return;
        setReviews(reviewsRes.reviews);
        const total = reviewsRes.pagination?.totalRecords ?? reviewsRes.reviews.length;
        setReviewsTotal(total);
        setReviewsTotalPages(Math.max(1, reviewsRes.pagination?.totalPages ?? 1));
      } catch {
        if (!cancelled) {
          setReviews([]);
          setReviewsTotal(product?.reviewCount ?? 0);
          setReviewsTotalPages(1);
        }
      } finally {
        if (!cancelled) setReviewsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [product?._id, reviewsPage]);

  const gallery = useMemo(() => {
    const arr = (product?.images ?? []).filter((x) => String(x || "").trim());
    return arr.length > 0 ? arr : [""];
  }, [product?.images]);

  const activeImageSrc = imageUrl(gallery[Math.min(selectedImage, gallery.length - 1)]);
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const currentCategoryId = product.category?._id ? String(product.category._id) : "";
    const list = (product.relatedProducts || []).filter((item) => {
      const itemCategoryId = item.category?._id ? String(item.category._id) : "";
      if (currentCategoryId && itemCategoryId) return itemCategoryId === currentCategoryId;
      const itemCategoryName = (item.category?.name || "").trim().toLowerCase();
      const currentCategoryName = (product.category?.name || "").trim().toLowerCase();
      if (currentCategoryName && itemCategoryName) return itemCategoryName === currentCategoryName;
      return true;
    });
    return list.slice(0, 5);
  }, [product?.category?._id, product?.category?.name, product?.relatedProducts]);
  const hasDiscount =
    product != null && product.mrp != null && Number(product.mrp) > Number(product.price ?? 0);
  /** Prefer API aggregate; only derive from page-1 reviews when aggregate missing (pagination would skew average). */
  const ratingFromFirstPageOnly =
    reviewsPage === 1 && reviews.length > 0
      ? reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / reviews.length
      : 0;
  const ratingAverage = Number(product?.ratingAverage ?? ratingFromFirstPageOnly ?? 0);
  const reviewCount = Number(product?.reviewCount ?? reviewsTotal ?? 0);
  /** Hide star summary when there are no reviews (no dummy data). */
  const showRatingSummary = reviews.length > 0 || reviewCount > 0;

  const showReviewsSection =
    product != null &&
    (reviewCount > 0 || reviewsTotal > 0 || reviews.length > 0 || reviewsLoading);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[40vh] w-full max-w-7xl items-center justify-center px-4 text-sm text-slate-600 sm:px-6 lg:px-8">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto flex min-h-[40vh] w-full max-w-7xl flex-col items-center justify-center gap-4 px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-lg font-semibold text-slate-900">Product not found</h1>
        <p className="max-w-md text-sm text-slate-600">
          This product may have been removed or the link is incorrect.
        </p>
        <Link
          to="/products"
          className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Browse products
        </Link>
      </main>
    );
  }

  return (
    <div className="min-w-0 bg-[#f7f7f7]">
      <section className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <div className="mb-5 text-xs text-slate-500">
          <Link to="/products" className="hover:text-emerald-700">Products</Link> / {product.name}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
            <div className="aspect-square overflow-hidden rounded-lg bg-[#f1f3f4] p-4">
              <img src={activeImageSrc} alt={product.name} className="h-full w-full object-contain" />
            </div>
            <div className="flex min-w-0 flex-wrap gap-2">
              {gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`h-16 w-16 overflow-hidden rounded-md border bg-[#f1f3f4] p-1 ${idx === selectedImage ? "border-emerald-500" : "border-slate-200"}`}
                >
                  <img src={imageUrl(img)} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            {product.category?.name ? (
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{product.category.name}</p>
            ) : null}
            <h1 className="text-2xl font-semibold text-slate-900">{product.name}</h1>
            {product.shortDescription?.trim() ? (
              <p className="text-sm text-slate-600">{product.shortDescription}</p>
            ) : null}

            {showRatingSummary ? (
              <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-amber-700">
                  <Star className="h-4 w-4 fill-current" />
                  {ratingAverage.toFixed(1)}
                </span>
                <span>
                  {reviewCount} {reviewCount === 1 ? "Review" : "Reviews"}
                </span>
              </div>
            ) : null}

            <div>
              <p className="text-xs text-slate-500">MRP (Inclusive of taxes)</p>
              <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2">
                <span className="text-3xl font-bold text-slate-900">Rs {product.price}</span>
                {hasDiscount ? <span className="text-base text-slate-400 line-through">Rs {product.mrp}</span> : null}
              </div>
              <p className="mt-1 text-xs text-slate-500">Unit price / per {product.unit ? `(${product.unit})` : ""}</p>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-800">Quantity</p>
              <div className="inline-flex items-center rounded-md border border-slate-300">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-3 py-1.5 text-lg">-</button>
                <span className="min-w-10 px-2 text-center text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => {
                      const max = Number(product.stockQuantity ?? 0);
                      if (max > 0) return Math.min(max, q + 1);
                      return q + 1;
                    })
                  }
                  className="px-3 py-1.5 text-lg"
                >
                  +
                </button>
              </div>
              {Number(product.stockQuantity ?? 0) > 0 ? (
                <p className="mt-1 text-xs text-slate-500">{product.stockQuantity} in stock</p>
              ) : (
                <p className="mt-1 text-xs text-amber-700">Out of stock — you can still enquire with support.</p>
              )}
            </div>

            <div className="flex min-w-0 flex-wrap gap-3">
              <button
                type="button"
                disabled={Number(product.stockQuantity ?? 0) <= 0}
                onClick={() => {
                  void addToCart(
                    {
                      id: product._id,
                      slug: product._id,
                      name: product.name,
                      image: activeImageSrc,
                      price: Number(product.price ?? 0),
                      mrp: product.mrp ?? null,
                    },
                    quantity,
                  );
                }}
                className="flex-1 rounded-md bg-[#f57a20] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#e96c11] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add to cart
              </button>
              <button
                type="button"
                disabled={Number(product.stockQuantity ?? 0) <= 0}
                onClick={async () => {
                  await replaceCartWithItem(
                    {
                      id: product._id,
                      slug: product._id,
                      name: product.name,
                      image: activeImageSrc,
                      price: Number(product.price ?? 0),
                      mrp: product.mrp ?? null,
                    },
                    quantity,
                  );
                  navigate("/buy-now");
                }}
                className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy now
              </button>
            </div>

            <div className="flex min-w-0 flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Truck className="h-4 w-4" />
                {Number(product.stockQuantity ?? 0) > 0 ? `In stock (${product.stockQuantity})` : "Unavailable"}
              </span>
              <span className="inline-flex items-center gap-1"><ShieldCheck className="h-4 w-4" /> Secure checkout</span>
              {product.productType?.trim() ? (
                <span className="inline-flex items-center gap-1"><Leaf className="h-4 w-4" /> {product.productType}</span>
              ) : null}
            </div>
          </div>
        </div>

        <article className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900">Product Details</h2>
          <ProductDescriptionBlock text={product.description || ""} />
        </article>

        {showReviewsSection ? (
          <article className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex min-w-0 flex-wrap items-end justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Customer reviews</h2>
              {reviewsTotal > 0 ? (
                <p className="text-xs text-slate-500">
                  Showing {(reviewsPage - 1) * REVIEWS_PER_PAGE + 1}–
                  {Math.min(reviewsPage * REVIEWS_PER_PAGE, reviewsTotal)} of {reviewsTotal}
                </p>
              ) : null}
            </div>

            {reviewsLoading ? (
              <p className="mt-4 text-sm text-slate-600">Loading reviews…</p>
            ) : reviews.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No reviews on this page.</p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {reviews.map((review) => (
                  <div key={review._id} className="min-w-0 rounded-lg border border-slate-200 p-3">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">{review.user?.name || "Customer"}</p>
                      <span className="text-xs text-slate-500">{formatDate(review.createdAt)}</span>
                    </div>
                    <div className="mb-2 flex items-center gap-1 text-amber-500">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${idx < Math.round(Number(review.rating || 0)) ? "fill-current" : ""}`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700">{review.comment || "—"}</p>
                  </div>
                ))}
              </div>
            )}

            {reviewsTotalPages > 1 ? (
              <div className="mt-6 flex min-w-0 flex-wrap items-center justify-center gap-2 sm:justify-between">
                <button
                  type="button"
                  disabled={reviewsPage <= 1 || reviewsLoading}
                  onClick={() => setReviewsPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-xs text-slate-500">
                  Page {reviewsPage} of {reviewsTotalPages}
                </span>
                <button
                  type="button"
                  disabled={reviewsPage >= reviewsTotalPages || reviewsLoading}
                  onClick={() => setReviewsPage((p) => Math.min(reviewsTotalPages, p + 1))}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            ) : null}
          </article>
        ) : null}

        <article className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900">Related products</h2>
          {relatedProducts.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No related products found.</p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <Link
                  key={item._id}
                  to={`/products/${encodeURIComponent(item._id)}`}
                  className="overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:shadow-sm"
                >
                  <div className="aspect-square bg-[#f1f3f4] p-2">
                    <img
                      src={imageUrl(item.images?.[0])}
                      alt={item.name}
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-1 p-3 text-center">
                    <p className="line-clamp-2 text-sm font-medium text-slate-900">{item.name}</p>
                    <p className="text-sm font-semibold text-slate-900">
                      From Rs {item.price} <span className="text-xs font-normal text-slate-400 line-through">Rs {item.mrp}</span>
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}

