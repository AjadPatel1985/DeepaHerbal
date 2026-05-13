import { useEffect, useId, useState } from "react";
import { toast } from "react-toastify";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { Modal } from "@/components/ui/Modal";
import { BASE_URL_IMAGE } from "@/constants/api";
import { listCategoriesManage } from "@/services/categoryService";
import type { CategoryDto } from "@/services/categoryService";
import {
  createProduct,
  updateProduct,
  type ProductDto,
  type ProductPayload,
} from "@/services/productService";

type Mode = "create" | "edit";

const MAX_IMAGES = 20;

interface ProductFormModalProps {
  open: boolean;
  mode: Mode;
  product: ProductDto | null;
  onClose: () => void;
  onSaved: () => void;
}

function resolveCategoryId(p: ProductDto): string {
  const c = p.category;
  if (typeof c === "string") return c;
  return c._id ?? "";
}

/** Strip empty Quill output; keep HTML when present. */
function normalizeRichTextDescription(html: string): string {
  const t = html.trim();
  if (!t) return "";
  const visibleText = t.replace(/<[^>]+>/g, "").replace(/\u00a0/g, " ").trim();
  if (!visibleText) return "";
  return t;
}

function storedImageUrl(filename: string): string | null {
  if (!filename?.trim()) return null;
  const s = filename.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${BASE_URL_IMAGE}${s.replace(/^\//, "")}`;
}

export function ProductFormModal({
  open,
  mode,
  product,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const baseId = useId();
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<CategoryDto[]>([]);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [keptImagePaths, setKeptImagePaths] = useState<string[]>([]);
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);

  const [price, setPrice] = useState("0");
  const [mrp, setMrp] = useState("");
  const [stockQuantity, setStockQuantity] = useState("0");
  const [unit, setUnit] = useState("strip");
  const [sku, setSku] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!open) return;

    async function loadCats() {
      try {
        const res = await listCategoriesManage({ page: 1, limit: 200, isActive: "true" });
        setCategories(res.categories.filter((c) => c.isActive !== false));
      } catch {
        setCategories([]);
        toast.error("Could not load categories.");
      }
    }

    void loadCats();

    if (mode === "edit" && product) {
      setName(product.name ?? "");
      setSlug(product.slug ?? "");
      setCategoryId(resolveCategoryId(product));
      setShortDescription(product.shortDescription ?? "");
      setDescription(product.description ?? "");
      setKeptImagePaths(Array.isArray(product.images) ? [...product.images] : []);
      setNewImageFiles([]);
      setPrice(String(product.price ?? 0));
      setMrp(product.mrp != null && product.mrp !== undefined ? String(product.mrp) : "");
      setStockQuantity(String(product.stockQuantity ?? 0));
      setUnit(product.unit ?? "unit");
      setSku(product.sku ?? "");
      setSortOrder(String(product.sortOrder ?? 0));
      setIsFeatured(product.isFeatured === true);
      setIsActive(product.isActive !== false);
    } else {
      setName("");
      setSlug("");
      setCategoryId("");
      setShortDescription("");
      setDescription("");
      setKeptImagePaths([]);
      setNewImageFiles([]);
      setPrice("0");
      setMrp("");
      setStockQuantity("0");
      setUnit("strip");
      setSku("");
      setSortOrder("0");
      setIsFeatured(false);
      setIsActive(true);
    }
  }, [open, mode, product]);

  useEffect(() => {
    const urls = newImageFiles.map((f) => URL.createObjectURL(f));
    setNewPreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [newImageFiles]);

  const totalImageCount = keptImagePaths.length + newImageFiles.length;

  const onPickImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list?.length) return;
    const next: File[] = [...newImageFiles];
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (!f.type.startsWith("image/")) {
        toast.warning("Use JPEG, PNG, or WebP images only.");
        continue;
      }
      if (keptImagePaths.length + next.length >= MAX_IMAGES) {
        toast.warning(`At most ${MAX_IMAGES} images.`);
        break;
      }
      next.push(f);
    }
    setNewImageFiles(next);
    e.target.value = "";
  };

  const removeNewImage = (index: number) => {
    setNewImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeKeptImage = (path: string) => {
    setKeptImagePaths((prev) => prev.filter((p) => p !== path));
  };

  const buildPayload = (): ProductPayload | null => {
    const nameTrim = name.trim();
    if (!nameTrim) {
      toast.error("Name is required.");
      return null;
    }
    if (!categoryId.trim()) {
      toast.error("Category is required.");
      return null;
    }

    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      toast.error("Enter a valid price.");
      return null;
    }

    const stockNum = parseInt(String(stockQuantity).trim(), 10);
    if (Number.isNaN(stockNum) || stockNum < 0) {
      toast.error("Stock must be a whole number ≥ 0.");
      return null;
    }

    let mrpVal: number | null = null;
    if (mrp.trim()) {
      const m = Number(mrp);
      if (!Number.isFinite(m) || m < 0) {
        toast.error("Enter a valid MRP or leave it empty.");
        return null;
      }
      mrpVal = m;
    }

    const sortNum = Number(sortOrder);
    const sortOrderVal = Number.isFinite(sortNum) ? sortNum : 0;

    const out: ProductPayload = {
      name: nameTrim,
      category: categoryId.trim(),
      shortDescription: shortDescription.trim(),
      description: normalizeRichTextDescription(description),
      price: priceNum,
      mrp: mrpVal,
      stockQuantity: stockNum,
      unit: unit.trim() || "unit",
      isActive,
      sku: sku.trim(),
      isFeatured,
      sortOrder: sortOrderVal,
      imageFiles: newImageFiles,
    };
    if (mode === "edit") {
      out.existingImagePaths = [...keptImagePaths];
    }
    if (mode === "edit" && slug.trim()) {
      out.slug = slug.trim();
    }
    return out;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    if (!payload) return;

    setSaving(true);
    try {
      if (mode === "create") {
        await createProduct(payload);
        toast.success("Product created.");
      } else if (product?._id) {
        await updateProduct(product._id, payload);
        toast.success("Product updated.");
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const title = mode === "create" ? "Add product" : "Edit product";

  return (
    <Modal
      isOpen={open}
      onClose={() => {
        if (!saving) onClose();
      }}
      title={title}
      size="2xl"
      bodyClassName="max-h-[min(80vh,720px)] overflow-y-auto"
      footer={
        <>
          <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={`${baseId}-product-form`} disabled={saving}>
            {saving ? "Saving…" : mode === "create" ? "Create" : "Save"}
          </Button>
        </>
      }
    >
      <form id={`${baseId}-product-form`} onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="min-w-0 md:col-span-2">
            <label htmlFor={`${baseId}-name`} className="mb-1 block text-xs font-medium text-slate-600">
              Name <span className="text-red-600">*</span>
            </label>
            <Input
              id={`${baseId}-name`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Sample Tablet"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor={`${baseId}-cat`} className="mb-1 block text-xs font-medium text-slate-600">
              Category <span className="text-red-600">*</span>
            </label>
            <select
              id={`${baseId}-cat`}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="h-11 w-full min-w-0 rounded-lg border border-border bg-rectangle px-3 text-base text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor={`${baseId}-unit`} className="mb-1 block text-xs font-medium text-slate-600">
              Unit
            </label>
            <Input
              id={`${baseId}-unit`}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="strip"
            />
          </div>

          {mode === "edit" && (
            <div className="min-w-0 md:col-span-2">
              <label htmlFor={`${baseId}-slug`} className="mb-1 block text-xs font-medium text-slate-600">
                Slug (optional — change only if needed)
              </label>
              <Input
                id={`${baseId}-slug`}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="sample-tablet"
              />
            </div>
          )}

          <div className="min-w-0">
            <label htmlFor={`${baseId}-price`} className="mb-1 block text-xs font-medium text-slate-600">
              Price <span className="text-red-600">*</span>
            </label>
            <Input
              id={`${baseId}-price`}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <div className="min-w-0">
            <label htmlFor={`${baseId}-mrp`} className="mb-1 block text-xs font-medium text-slate-600">
              MRP
            </label>
            <Input
              id={`${baseId}-mrp`}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              placeholder="Optional"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor={`${baseId}-stock`} className="mb-1 block text-xs font-medium text-slate-600">
              Stock quantity
            </label>
            <Input
              id={`${baseId}-stock`}
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={stockQuantity}
              onChange={(e) => setStockQuantity(e.target.value)}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor={`${baseId}-sku`} className="mb-1 block text-xs font-medium text-slate-600">
              SKU
            </label>
            <Input
              id={`${baseId}-sku`}
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="Optional"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor={`${baseId}-sort`} className="mb-1 block text-xs font-medium text-slate-600">
              Sort order
            </label>
            <Input
              id={`${baseId}-sort`}
              type="number"
              inputMode="numeric"
              step={1}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center md:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Featured on homepage
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Active
            </label>
          </div>

          <div className="min-w-0 md:col-span-2">
            <label htmlFor={`${baseId}-short`} className="mb-1 block text-xs font-medium text-slate-600">
              Short description
            </label>
            <Textarea
              id={`${baseId}-short`}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              rows={2}
              className="min-h-[72px]"
            />
          </div>

          <div className="min-w-0 md:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-600">Description</span>
            <RichTextEditor
              id={`${baseId}-desc`}
              value={description}
              onChange={setDescription}
              placeholder="Full product details — headings, lists, and links are supported."
              minEditorHeight={220}
            />
          </div>

          <div className="min-w-0 md:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-600">Images</span>
            <p className="mb-2 text-xs text-slate-500">
              JPEG, PNG, or WebP — up to {MAX_IMAGES} files. First image is used as the list thumbnail.
            </p>
            <input
              id={`${baseId}-imgs`}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="block w-full min-w-0 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-800"
              onChange={onPickImages}
              disabled={totalImageCount >= MAX_IMAGES}
            />
            <div className="mt-3 flex flex-wrap gap-3">
              {keptImagePaths.map((pth) => {
                const src = storedImageUrl(pth);
                if (!src) return null;
                return (
                  <div
                    key={pth}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeKeptImage(pth)}
                      className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
                      aria-label="Remove image"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
              {newPreviews.map((src, i) => (
                <div
                  key={`new-${i}-${src}`}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewImage(i)}
                    className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
                    aria-label="Remove new image"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
