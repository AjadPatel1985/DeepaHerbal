import { Truck } from "lucide-react";
import type { Cart } from "@/types/storefront";

type CartSummaryProps = {
  cart: Cart;
};

export const CartSummary = ({ cart }: CartSummaryProps) => {
  return (
    <aside className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <h4 className="font-semibold text-slate-900">Checkout Summary</h4>
      <div className="mt-3 space-y-2 text-sm">
        <p className="flex justify-between"><span>Subtotal</span><span>Rs {cart.subtotal}</span></p>
        <p className="flex justify-between"><span>Shipping</span><span>{cart.shipping === 0 ? "Free" : `Rs ${cart.shipping}`}</span></p>
        <p className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold"><span>Total</span><span>Rs {cart.total}</span></p>
      </div>
      <p className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
        <Truck size={14} /> Free delivery on orders above Rs {cart.freeDeliveryThreshold}
      </p>
      <button className="mt-4 w-full rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Proceed to Checkout</button>
    </aside>
  );
};
