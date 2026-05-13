import type { Product } from "@/types/storefront";

type ProductCardProps = {
  product: Product;
  onAddToCart?: (product: Product) => void;
};

export const ProductCard = ({ product, onAddToCart }: ProductCardProps) => {
  return (
    <article className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="text-base font-semibold text-slate-900">{product.name}</h4>
        <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">{"\u2B50"} {product.rating}</span>
      </div>
      <p className="mt-2 text-sm text-slate-600">{product.concern}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700">{product.type}</span>
        <span className="text-lg font-bold text-emerald-700">Rs {product.price}</span>
      </div>
      <button
        onClick={() => onAddToCart?.(product)}
        className="mt-4 w-full rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
      >
        Add to Cart
      </button>
    </article>
  );
};
