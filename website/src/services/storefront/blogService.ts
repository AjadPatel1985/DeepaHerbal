import { apiBaseUrl } from "../../config/api";
import { getToken } from "./authService";

export interface WebsiteBlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  metaDescription?: string;
  coverImage?: string | null;
  coverImageAlt?: string | null;
  tags?: string[];
  publishedAt?: string;
  isFeatured?: boolean;
}

export interface WebsiteBlogsResponse {
  posts: WebsiteBlogPost[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export async function getWebsiteBlogs(params: { page?: number; limit?: number; search?: string } = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.max(1, params.limit ?? 12);
  const search = params.search?.trim() ?? "";
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search) query.set("search", search);

  const res = await fetch(`${apiBaseUrl}/blogs?${query.toString()}`, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    throw new Error("Failed to fetch blogs.");
  }

  const body = (await res.json()) as { data?: WebsiteBlogsResponse } & WebsiteBlogsResponse;
  const payload = body.data ?? body;
  return {
    posts: Array.isArray(payload.posts) ? payload.posts : [],
    pagination: payload.pagination ?? {
      totalRecords: 0,
      currentPage: page,
      totalPages: 1,
      pageSize: limit,
    },
  } as WebsiteBlogsResponse;
}

export type BlogCommentPublic = {
  _id: string;
  authorName: string;
  body: string;
  createdAt?: string;
  status?: string;
};

export type BlogCommentsResponse = {
  comments: BlogCommentPublic[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
};

function parseJson(text: string): unknown {
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

export async function getBlogComments(slug: string, params: { page?: number; limit?: number } = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.max(1, Math.min(50, params.limit ?? 10));
  const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
  const res = await fetch(`${apiBaseUrl}/blogs/slug/${encodeURIComponent(slug)}/comments?${qs.toString()}`, {
    headers: { Accept: "application/json" },
  });
  const text = await res.text();
  const json = parseJson(text) as {
    data?: BlogCommentsResponse;
    status?: boolean;
    message?: string;
  };
  if (!res.ok || json?.status === false) {
    throw new Error((json && json.message) || "Failed to load comments.");
  }
  const payload = (json?.data ?? json) as BlogCommentsResponse;
  return {
    comments: Array.isArray(payload.comments) ? payload.comments : [],
    pagination: payload.pagination ?? {
      totalRecords: 0,
      currentPage: page,
      totalPages: 1,
      pageSize: limit,
    },
  };
}

export async function createBlogComment(slug: string, body: string): Promise<BlogCommentPublic> {
  const token = getToken();
  if (!token) throw new Error("Please login to comment.");

  const res = await fetch(`${apiBaseUrl}/blogs/slug/${encodeURIComponent(slug)}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ body }),
  });
  const text = await res.text();
  const json = parseJson(text) as {
    data?: { comment?: BlogCommentPublic };
    status?: boolean;
    message?: string;
  };
  if (!res.ok || json?.status === false) {
    throw new Error((json && json.message) || "Failed to post comment.");
  }
  const comment = json?.data?.comment;
  if (!comment?._id) throw new Error("Invalid server response.");
  return comment;
}

export async function getWebsiteBlogBySlug(slug: string) {
  const res = await fetch(`${apiBaseUrl}/blogs/slug/${encodeURIComponent(slug)}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch blog detail.");
  }
  const body = (await res.json()) as { data?: WebsiteBlogPost } & WebsiteBlogPost;
  return (body.data ?? body) as WebsiteBlogPost;
}

