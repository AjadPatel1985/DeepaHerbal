import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { apiOrigin } from "../config/api";
import { useAuth } from "../contexts/AuthContext";
import {
  createBlogComment,
  getBlogComments,
  getWebsiteBlogBySlug,
  getWebsiteBlogs,
  type BlogCommentPublic,
  type WebsiteBlogPost,
} from "../services/storefront/blogService";
import { projectName } from "../constants/branding";
import { JsonLd } from "../seo/JsonLd";
import { Seo } from "../seo/Seo";
import { absoluteUrl } from "../seo/siteUrl";
import { blogListPreviewText } from "../utils/blogPreview";
import { validateBlogComment } from "../utils/blogCommentValidation";
import { formatBlogTagsLine } from "../utils/blogTags";
import { formatBlogPublishedDate } from "../utils/formatBlogDate";
import { BlogShare } from "../components/storefront/BlogShare";

const DUMMY_BLOG_IMAGE =
  "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80";

function imageUrl(path?: string | null) {
  if (!path?.trim()) return DUMMY_BLOG_IMAGE;
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}

function isLikelyHtml(s: string): boolean {
  const t = s.trim();
  if (!t) return false;
  if (t.startsWith("<")) return true;
  return /<\s*[a-zA-Z][\s\S]*?>/.test(s);
}

function stripTagsLoose(s: string): string {
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function formatCommentDate(value?: string) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function BlogDetailPage() {
  const { slug = "" } = useParams();
  const location = useLocation();
  const { user, ready } = useAuth();
  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState<WebsiteBlogPost | null>(null);
  const [related, setRelated] = useState<WebsiteBlogPost[]>([]);
  const [comments, setComments] = useState<BlogCommentPublic[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setLoading(true);
      setNotFound(false);
      setPost(null);
      try {
        const detail = await getWebsiteBlogBySlug(slug);
        if (!active) return;
        if (!detail?._id) {
          setNotFound(true);
          setPost(null);
        } else {
          setPost(detail);
        }
      } catch {
        if (!active) return;
        setNotFound(true);
        setPost(null);
      } finally {
        if (active) setLoading(false);
      }

      try {
        const rel = await getWebsiteBlogs({ page: 1, limit: 3 });
        if (!active) return;
        setRelated(rel.posts);
      } catch {
        if (!active) return;
        setRelated([]);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    setCommentText("");
    setCommentError(null);
  }, [slug]);

  const isLiveBlogPost = Boolean(post?._id);

  useEffect(() => {
    if (!slug || !isLiveBlogPost) {
      setComments([]);
      return;
    }
    let cancelled = false;
    setCommentsLoading(true);
    void (async () => {
      try {
        const res = await getBlogComments(slug, { page: 1, limit: 50 });
        if (!cancelled) setComments(res.comments);
      } catch {
        if (!cancelled) setComments([]);
      } finally {
        if (!cancelled) setCommentsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, isLiveBlogPost]);

  const relatedPosts = useMemo(
    () => (post ? related.filter((x) => x.slug !== post.slug).slice(0, 3) : []),
    [post, related],
  );

  const blogDescription = useMemo(() => {
    if (!post) return "";
    const ex = (post.excerpt ?? "").trim();
    if (ex) return ex;
    const body = (post.content ?? "").trim();
    if (isLikelyHtml(body)) return stripTagsLoose(body) || post.title;
    return body.slice(0, 300) || post.title;
  }, [post]);

  const shareUrl = useMemo(() => {
    const postSlug = post?.slug ?? slug;
    if (typeof window !== "undefined") {
      return `${window.location.origin}/blogs/${encodeURIComponent(postSlug)}`;
    }
    return absoluteUrl(`/blogs/${encodeURIComponent(postSlug)}`);
  }, [post?.slug, slug]);

  const blogJsonLd = useMemo(() => {
    if (!post || !isLiveBlogPost) return null;
    const img = imageUrl(post.coverImage);
    const imageAbs = img.startsWith("http") ? img : undefined;
    return {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: blogDescription,
      datePublished: post.publishedAt,
      image: imageAbs,
      author: { "@type": "Organization", name: projectName },
      publisher: { "@type": "Organization", name: projectName },
      mainEntityOfPage: absoluteUrl(`/blogs/${encodeURIComponent(slug)}`),
    };
  }, [post, isLiveBlogPost, blogDescription, slug]);

  if (loading) {
    return (
      <>
        <Seo title="Blog article" description="Loading article on DeepaHerbal." noindex />
        <div className="mx-auto flex min-h-[40vh] w-full max-w-7xl items-center justify-center px-4 text-sm text-slate-600 sm:px-6 lg:px-8">
          Loading blog detail...
        </div>
      </>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto flex min-h-[50vh] w-full max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
        <Seo title="Article not found" description="This blog post could not be found." noindex />
        <h1 className="text-2xl font-semibold text-slate-900">Article not found</h1>
        <p className="mt-2 text-sm text-slate-600">It may have been removed or the link is incorrect.</p>
        <Link
          to="/blogs"
          className="mt-6 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Back to blog
        </Link>
      </div>
    );
  }

  if (!post) {
    return null;
  }

  const contentBody = (post.content ?? "").trim();
  const contentFallback = (post.excerpt ?? "").trim() || "No content available.";
  const contentIsHtml = isLikelyHtml(contentBody);
  const coverImageAltText = (post.coverImageAlt ?? "").trim() || post.title;

  const loginReturnPath = location.pathname || `/blogs/${encodeURIComponent(slug)}`;

  const onSubmitComment = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!slug || !isLiveBlogPost) return;
    setCommentError(null);
    const validation = validateBlogComment(commentText);
    if (!validation.ok) {
      setCommentError(validation.message);
      return;
    }
    setCommentSubmitting(true);
    try {
      const created = await createBlogComment(slug, validation.text);
      if (created.status === "approved") {
        setComments((prev) => [created, ...prev]);
        toast.success("Comment posted.");
      } else {
        toast.success("Comment submitted for review. It will appear after approval.");
      }
      setCommentText("");
      setCommentError(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not post comment.");
    } finally {
      setCommentSubmitting(false);
    }
  };

  return (
    <>
      <Seo
        title={post.title}
        description={blogDescription}
        ogType="article"
        ogImage={imageUrl(post.coverImage)}
        noindex={!isLiveBlogPost}
      />
      {blogJsonLd ? <JsonLd data={blogJsonLd} /> : null}
    <div className="min-w-0 bg-[#faf9f6]">
      <section className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <div className="mb-4 text-xs text-slate-500">
          <Link to="/blogs" className="hover:text-emerald-700">Blog</Link> / {post.title}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <article className="rounded-xl border border-slate-200 bg-white p-5">
            <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">{post.title}</h1>
            <p className="mt-2 flex min-w-0 flex-nowrap items-center gap-x-2 text-xs uppercase tracking-wide text-emerald-700">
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
            <BlogShare title={post.title} shareUrl={shareUrl} />
            <div className="mt-4 overflow-hidden rounded-xl bg-slate-100">
              <img
                src={imageUrl(post.coverImage)}
                alt={coverImageAltText}
                className="h-full max-h-[460px] w-full object-cover"
              />
            </div>
            {contentIsHtml ? (
              <div
                className="blog-detail-content mt-6 max-w-none min-w-0 overflow-x-auto text-sm leading-7 text-slate-700"
                // eslint-disable-next-line react/no-danger -- HTML authored in admin CMS
                dangerouslySetInnerHTML={{ __html: contentBody }}
              />
            ) : (
              <div className="prose prose-slate mt-6 max-w-none text-sm leading-7">
                <p className="whitespace-pre-line">{contentBody || contentFallback}</p>
              </div>
            )}

            {isLiveBlogPost ? (
              <section className="mt-10 border-t border-slate-200 pt-8" aria-labelledby="blog-comments-heading">
                <h2 id="blog-comments-heading" className="text-lg font-semibold text-slate-900">
                  Comments
                </h2>

                {commentsLoading ? (
                  <p className="mt-3 text-sm text-slate-500">Loading comments…</p>
                ) : comments.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">No comments yet. Be the first to share your thoughts.</p>
                ) : (
                  <ul className="mt-4 space-y-4">
                    {comments.map((c) => (
                      <li key={c._id} className="rounded-lg border border-slate-100 bg-slate-50/80 px-4 py-3">
                        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
                          <span className="font-medium text-slate-900">{c.authorName}</span>
                          <time className="text-xs text-slate-500" dateTime={c.createdAt}>
                            {formatCommentDate(c.createdAt)}
                          </time>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{c.body}</p>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-6">
                  {!ready ? (
                    <p className="text-sm text-slate-500">Checking sign-in…</p>
                  ) : user ? (
                    <form noValidate onSubmit={(ev) => void onSubmitComment(ev)} className="space-y-3">
                      <label htmlFor="blog-comment-body" className="block text-sm font-medium text-slate-700">
                        Add a comment
                      </label>
                      <textarea
                        id="blog-comment-body"
                        value={commentText}
                        onChange={(e) => {
                          setCommentText(e.target.value);
                          setCommentError(null);
                        }}
                        rows={4}
                        maxLength={2000}
                        placeholder="Share your thoughts…"
                        aria-invalid={commentError ? true : undefined}
                        aria-describedby={commentError ? "blog-comment-hint blog-comment-error" : "blog-comment-hint"}
                        className={`min-h-0 w-full min-w-0 rounded-lg border px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                          commentError
                            ? "border-red-300 focus:border-red-500 focus:ring-red-500/25"
                            : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-500/20"
                        }`}
                      />
                      <p id="blog-comment-hint" className="text-xs text-slate-500">
                        No links or HTML. Be respectful — inappropriate language is not allowed.
                      </p>
                      {commentError ? (
                        <p id="blog-comment-error" className="text-sm text-red-600" role="alert">
                          {commentError}
                        </p>
                      ) : null}
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="submit"
                          disabled={commentSubmitting}
                          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {commentSubmitting ? "Posting…" : "Post comment"}
                        </button>
                        <span className="text-xs text-slate-500">You must be signed in as a customer to post.</span>
                      </div>
                    </form>
                  ) : (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-700">
                      <p className="font-medium text-slate-900">Sign in to comment</p>
                      <p className="mt-1 text-slate-600">Only logged-in customers can post comments on this blog.</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link
                          to="/login"
                          state={{ from: loginReturnPath }}
                          className="inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                        >
                          Log in
                        </Link>
                        <Link
                          to="/register"
                          state={{ from: loginReturnPath }}
                          className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                        >
                          Create account
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            ) : (
              <p className="mt-8 border-t border-slate-100 pt-6 text-sm text-slate-500">
                Comments are available on published posts from this site.
              </p>
            )}
          </article>

          <aside className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="text-base font-semibold text-slate-900">Related Blogs</h2>
              <div className="mt-3 space-y-3">
                {relatedPosts.map((item) => (
                  <Link key={`${item._id}-${item.slug}`} to={`/blogs/${encodeURIComponent(item.slug)}`} className="flex min-w-0 gap-3 rounded-lg border border-slate-200 p-2 hover:bg-slate-50">
                    <img
                      src={imageUrl(item.coverImage)}
                      alt={(item.coverImageAlt ?? "").trim() || item.title}
                      className="h-16 w-20 shrink-0 rounded-md object-cover"
                    />
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-medium text-slate-900">{item.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-600">{blogListPreviewText(item, 120)}</p>
                      <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        Continue <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
    </>
  );
}

