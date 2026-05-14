import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { apiOrigin } from "../config/api";
import { getWebsiteBlogs, type WebsiteBlogPost } from "../services/storefront/blogService";
import { Seo } from "../seo/Seo";

const DUMMY_BLOG_IMAGE =
  "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80";

const DUMMY_POSTS: WebsiteBlogPost[] = [
  {
    _id: "blog-d-1",
    title: "How Does Cold Weather Affect Heart Health",
    slug: "how-does-cold-weather-affect-heart-health",
    excerpt: "Winter can increase strain on the cardiovascular system. Learn simple ways to stay safe.",
    coverImage: "",
    tags: ["Immunity Wellness"],
    publishedAt: new Date().toISOString(),
  },
  {
    _id: "blog-d-2",
    title: "B12 Options For Vegetarians: Foods to Boost Vitamin B12 Naturally",
    slug: "b12-options-for-vegetarians",
    excerpt: "Natural vegetarian sources and practical tips to improve your vitamin B12 intake.",
    coverImage: "",
    tags: ["Daily Wellness"],
    publishedAt: new Date().toISOString(),
  },
  {
    _id: "blog-d-3",
    title: "Natural Ayurvedic Remedies for Throat Infection Relief",
    slug: "natural-ayurvedic-remedies-for-throat-infection",
    excerpt: "Herbal ways to soothe throat discomfort and support recovery naturally.",
    coverImage: "",
    tags: ["Immunity Wellness"],
    publishedAt: new Date().toISOString(),
  },
];

function imageUrl(path?: string | null) {
  if (!path?.trim()) return DUMMY_BLOG_IMAGE;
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

export function BlogsPage() {
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<WebsiteBlogPost[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getWebsiteBlogs({ page, limit: 9, search });
      setPosts(res.posts);
      setTotalPages(res.pagination.totalPages);
    } catch {
      setPosts([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const visiblePosts = useMemo(() => (posts.length > 0 ? posts : DUMMY_POSTS), [posts]);

  return (
    <div className="min-w-0 bg-[#faf9f6]">
      <Seo
        title="Blog"
        description="Health, wellness, and Ayurvedic tips from DeepaHerbal—articles on nutrition, immunity, and everyday care."
      />
      <section className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex min-w-0 flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Blog</h1>
            <p className="mt-1 text-sm text-slate-600">Latest health and ayurvedic wellness insights.</p>
          </div>
          <div className="flex min-w-0 flex-wrap gap-2">
            <input
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search blogs..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-200 focus:ring sm:w-64"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading blogs...</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visiblePosts.map((post) => (
              <article key={post._id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <Link to={`/blogs/${encodeURIComponent(post.slug)}`} className="block">
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                    <img
                      src={imageUrl(post.coverImage)}
                      alt={(post.coverImageAlt ?? "").trim() || post.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-emerald-700">
                      {post.tags?.[0] || "Wellness"} <span className="mx-2 text-slate-300">|</span> {formatDate(post.publishedAt)}
                    </p>
                    <h2 className="mt-1 line-clamp-2 text-lg font-medium text-slate-900">{post.title}</h2>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{post.excerpt || "Continue reading for detailed insights."}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-emerald-700">
                      Continue Reading <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}

        {posts.length === 0 ? <p className="mt-6 text-center text-xs text-slate-500">Showing dummy posts (API returned empty).</p> : null}

        {posts.length > 0 && totalPages > 1 ? (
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
        ) : null}
      </section>
    </div>
  );
}

