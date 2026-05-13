import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { BASE_URL_IMAGE } from "@/constants/api";
import {
  createBlog,
  getBlogManageById,
  updateBlog,
  type BlogPayload,
} from "@/services/blogService";

function parseTags(text: string): string[] {
  return text
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
}

function storedImageUrl(image: string | null | undefined): string | null {
  if (!image?.trim()) return null;
  const s = image.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${BASE_URL_IMAGE}${s.replace(/^\//, "")}`;
}

export function BlogEditorPage() {
  const navigate = useNavigate();
  const { blogId } = useParams();
  const isEdit = Boolean(blogId);
  const quillRef = useRef<ReactQuill | null>(null);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [sortOrder, setSortOrder] = useState("0");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");

  useEffect(() => {
    if (!coverImageFile) return;
    const url = URL.createObjectURL(coverImageFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverImageFile]);

  useEffect(() => {
    if (!isEdit || !blogId) return;
    const run = async () => {
      setLoading(true);
      try {
        const blog = await getBlogManageById(blogId);
        setTitle(blog.title ?? "");
        setSlug(blog.slug ?? "");
        setExcerpt(blog.excerpt ?? "");
        setContentHtml(blog.content ?? "");
        setCoverImage(blog.coverImage ?? null);
        setCoverImageFile(null);
        setCoverPreview(blog.coverImage ? storedImageUrl(blog.coverImage) : null);
        setTagsInput((blog.tags ?? []).join(", "));
        setIsPublished(blog.isPublished === true);
        setIsFeatured(blog.isFeatured === true);
        setSortOrder(String(blog.sortOrder ?? 0));
        setMetaTitle(blog.metaTitle ?? "");
        setMetaDescription(blog.metaDescription ?? "");
      } catch (err: unknown) {
        const msg =
          err && typeof err === "object" && "response" in err
            ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
            : undefined;
        toast.error(msg || "Failed to load blog.");
        navigate("/blogs", { replace: true });
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, [blogId, isEdit, navigate]);

  const onPickCoverImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) {
      setCoverImageFile(null);
      setCoverPreview(coverImage ? storedImageUrl(coverImage) : null);
      return;
    }
    if (!f.type.startsWith("image/")) {
      toast.warning("Please choose an image file.");
      e.target.value = "";
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.warning("Image too large. Max 10 MB.");
      e.target.value = "";
      return;
    }
    setCoverImageFile(f);
  };

  const clearSelectedImage = () => {
    setCoverImageFile(null);
    setCoverPreview(coverImage ? storedImageUrl(coverImage) : null);
  };

  const insertEditorImage = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp,image/gif";
    input.click();
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        toast.warning("Please choose an image file.");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.warning("Image too large. Max 10 MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result || "");
        if (!url) return;
        const quill = quillRef.current?.getEditor();
        if (!quill) return;
        const range = quill.getSelection(true);
        const index = range?.index ?? quill.getLength();
        quill.insertEmbed(index, "image", url, "user");
        quill.setSelection(index + 1, 0);
        setContentHtml(quill.root.innerHTML);
      };
      reader.readAsDataURL(file);
    };
  }, []);

  const quillModules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [2, 3, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["blockquote", "link", "image"],
          ["clean"],
        ],
        handlers: {
          image: insertEditorImage,
        },
      },
    }),
    [insertEditorImage],
  );

  const quillFormats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "list",
    "bullet",
    "blockquote",
    "link",
    "image",
  ];

  const buildPayload = (): BlogPayload | null => {
    const titleTrim = title.trim();
    if (!titleTrim) {
      toast.error("Title is required.");
      return null;
    }
    const plainText = contentHtml.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (isPublished && !plainText) {
      toast.error("Published post requires content.");
      return null;
    }
    const sortNum = Number(sortOrder);
    return {
      title: titleTrim,
      slug: slug.trim() || undefined,
      excerpt: excerpt.trim(),
      content: contentHtml,
      coverImage: coverImage ?? null,
      coverImageFile,
      tags: parseTags(tagsInput),
      isPublished,
      isFeatured,
      sortOrder: Number.isFinite(sortNum) ? sortNum : 0,
      metaTitle: metaTitle.trim(),
      metaDescription: metaDescription.trim(),
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    if (!payload) return;
    setSaving(true);
    try {
      if (isEdit && blogId) {
        await updateBlog(blogId, payload);
        toast.success("Blog updated.");
      } else {
        await createBlog(payload);
        toast.success("Blog created.");
      }
      navigate("/blogs");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Could not save blog.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-slate-500">Loading blog…</div>;
  }

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">{isEdit ? "Edit blog" : "Add blog"}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {isEdit ? "Update blog post content and metadata." : "Create a new blog post with rich content."}
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={() => navigate("/blogs")} disabled={saving}>
          Back to blogs
        </Button>
      </div>

      <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Title <span className="text-red-600">*</span>
            </label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="min-w-0">
            <label className="mb-1 block text-xs font-medium text-slate-600">Slug (optional)</label>
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
          </div>
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">Cover image</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onPickCoverImage}
              className="block w-full min-w-0 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-800"
            />
            {coverPreview ? (
              <div className="mt-2 flex items-start gap-3">
                <div className="h-24 w-24 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                  <img src={coverPreview} alt="" className="h-full w-full object-cover" />
                </div>
                {coverImageFile ? (
                  <button
                    type="button"
                    onClick={clearSelectedImage}
                    className="text-sm font-medium text-red-600 hover:text-red-700"
                  >
                    Remove selected file
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">Excerpt</label>
            <Textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={2} />
          </div>
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">Content</label>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <ReactQuill
                ref={quillRef}
                theme="snow"
                value={contentHtml}
                onChange={setContentHtml}
                modules={quillModules}
                formats={quillFormats}
                placeholder="Write blog content here..."
                className="min-h-[260px] [&_.ql-editor]:min-h-[210px]"
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Tip: use the image button in toolbar to upload images from your computer.
            </p>
          </div>
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">Tags (comma separated)</label>
            <Input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="wellness, immunity"
            />
          </div>
          <div className="min-w-0">
            <label className="mb-1 block text-xs font-medium text-slate-600">Sort order</label>
            <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
          </div>
          <div className="flex min-w-0 items-end gap-4">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Published
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Featured
            </label>
          </div>
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">Meta title</label>
            <Input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
          </div>
          <div className="min-w-0 md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600">Meta description</label>
            <Textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} rows={2} />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate("/blogs")} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Save" : "Create"}
          </Button>
        </div>
      </form>
    </div>
  );
}

