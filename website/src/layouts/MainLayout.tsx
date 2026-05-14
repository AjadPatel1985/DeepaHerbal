import { Outlet } from "react-router-dom";

import { CartDrawer } from "../components/storefront/CartDrawer";
import { SiteFooter } from "../components/storefront/SiteFooter";
import { SiteHeader } from "../components/storefront/SiteHeader";
import { GlobalStructuredData } from "../seo/GlobalStructuredData";

export const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f7f2] text-slate-800">
      <GlobalStructuredData />
      <SiteHeader />
      <CartDrawer />
      <div className="flex min-h-0 flex-1 flex-col">
        <Outlet />
      </div>
      <SiteFooter />
    </div>
  );
};
