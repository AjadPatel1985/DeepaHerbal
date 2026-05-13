import { useEffect, useId, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { BASE_URL_IMAGE } from "@/constants/api";
import {
  createCategory,
  listCategoriesForParents,
  updateCategory,
  type CategoryDto,
  type CreateCategoryPayload,
} from "@/services/categoryService";
import { cn } from "@/utils/cn";

type Mode = "create" | "edit";

interface CategoryFormModalProps {
  open: boolean;
  mode: Mode;
  category: CategoryDto | null;
  onClose: () => void;
  onSaved: () => void;
}

function parentId(cat: CategoryDto): string | null {
  const p = cat.parent;
  if (!p) return null;
  if (typeof p === "string") return p;
  return p._id ?? null;
}

function storedImageUrl(filename: string | null | undefined): string | null {
  if (!filename?.trim()) return null;
  const s = filename.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${BASE_URL_IMAGE}${s.replace(/^\//, "")}`;
}

export function CategoryFormModal({
  open,
  mode,
  category,
  onClose,
  onSaved,
}: CategoryFormModalProps) {
  const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
  const inputId = useId();
  const formId = `${inputId}-category-form`;
  const [saving, setSaving] = useState(false);
  const [parentOptions, setParentOptions] = useState<CategoryDto[]>([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [parent, setParent] = useState<string>("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!open) return;

    async function loadParents() {
      try {
        const exclude = mode === "edit" && category?._id ? category._id : undefined;
        const list = await listCategoriesForParents(exclude);
        setParentOptions(list);
      } catch {
        setParentOptions([]);
      }
    }

    void loadParents();

    if (mode === "edit" && category) {
      setName(category.name ?? "");
      setDescription(category.description ?? "");
      setImageFile(null);
      setImagePreview(storedImageUrl(category.image ?? null));
      const pid = parentId(category);
      setParent(pid ?? "");
      setSortOrder(String(category.sortOrder ?? 0));
      setIsActive(category.isActive !== false);
    } else {
      setName("");
      setDescription("");
      setImageFile(null);
      setImagePreview(null);
      setParent("");
      setSortOrder("0");
      setIsActive(true);
    }
  }, [open, mode, category]);

  useEffect(() => {
    if (!imageFile) return;
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) {
      setImageFile(null);
      return;
    }
    if (!f.type.startsWith("image/")) {
      toast.warning("Please choose an image file (JPEG, PNG, or WebP).");
      e.target.value = "";
      return;
    }
    if (f.size > MAX_IMAGE_BYTES) {
      toast.warning("Image is too large. Maximum allowed size is 10 MB.");
      e.target.value = "";
      return;
    }
    setImageFile(f);
  };

  const clearNewImage = () => {
    setImageFile(null);
    if (mode === "edit" && category) {
      setImagePreview(storedImageUrl(category.image ?? null));
    } else {
      setImagePreview(null);
    }
    const el = document.getElementById(`${inputId}-file`) as HTMLInputElement | null;
    if (el) el.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      toast.warning("Name is required.");
      return;
    }

    const sortNum = Number.parseInt(sortOrder, 10);
    const payload: CreateCategoryPayload = {
      name: trimmed,
      description: description.trim(),
      parent: parent || null,
      sortOrder: Number.isFinite(sortNum) ? sortNum : 0,
      isActive,
      imageFile: imageFile ?? undefined,
    };

    setSaving(true);
    try {
      if (mode === "create") {
        await createCategory(payload);
        toast.success("Category created.");
      } else if (category?._id) {
        await updateCategory(category._id, payload);
        toast.success("Category updated.");
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      const msg = (() => {
        if (!err || typeof err !== "object" || !("response" in err)) return undefined;
        const data = (err as { response?: { data?: { message?: string; msg?: string } } }).response
          ?.data;
        return data?.message || data?.msg;
      })();
      toast.error(
        msg || (mode === "create" ? "Failed to create category." : "Failed to update category."),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={open}
      onClose={() => !saving && onClose()}
      title={mode === "create" ? "Add category" : "Edit category"}
      size="md"
      footer={
        <>
          <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} disabled={saving}>
            {saving ? "Saving…" : mode === "create" ? "Create" : "Save"}
          </Button>
        </>
      }
    >
      <form id={formId} className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="cat-name" className="mb-1 block text-sm font-medium text-slate-700">
            Name <span className="text-red-600">*</span>
          </label>
          <Input
            id="cat-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Vitamins"
            required
            autoComplete="off"
          />
        </div>

        <div>
          <label htmlFor="cat-desc" className="mb-1 block text-sm font-medium text-slate-700">
            Description
          </label>
          <Textarea
            id="cat-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional"
            rows={3}
            className="min-h-[80px]"
          />
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700">Image</span>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <input
                id={`${inputId}-file`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onPickFile}
                className="block w-full min-w-0 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-teal-800 hover:file:bg-teal-100"
              />
              <p className="mt-1 text-xs text-slate-500">
                JPEG, PNG, or WebP · max 10 MB (server limit).
              </p>
            </div>
            {(imageFile || (mode === "edit" && category?.image && !imageFile)) && (
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
            )}
          </div>
          {imageFile && (
            <button
              type="button"
              onClick={clearNewImage}
              className="mt-2 text-sm font-medium text-red-600 hover:text-red-700"
            >
              Remove selected file
            </button>
          )}
        </div>

        <div>
          <label htmlFor="cat-parent" className="mb-1 block text-sm font-medium text-slate-700">
            Parent category
          </label>
          <select
            id="cat-parent"
            value={parent}
            onChange={(e) => setParent(e.target.value)}
            className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            <option value="">None (top level)</option>
            {parentOptions.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-4">
          <div className="min-w-[120px] flex-1">
            <label htmlFor="cat-sort" className="mb-1 block text-sm font-medium text-slate-700">
              Sort order
            </label>
            <Input
              id="cat-sort"
              type="number"
              inputMode="numeric"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>
          <div className="flex items-end pb-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className={cn(
                  "h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500",
                )}
              />
              Active
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
}
