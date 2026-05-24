import type { ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useAuth } from "./contexts/AuthContext";
import { MainLayout } from "./layouts/MainLayout";
import { AboutPage } from "./pages/About";
import { BlogDetailPage } from "./pages/BlogDetail";
import { BlogsPage } from "./pages/Blogs";
import { BuyNowPage } from "./pages/BuyNow";
import { BuyNowSuccessPage } from "./pages/BuyNowSuccess";
import { Contact } from "./pages/Contact";
import { ForgotPassword } from "./pages/ForgotPassword";
import { Login } from "./pages/Login";
import { OrdersPage } from "./pages/Orders";
import { PrivacyPage } from "./pages/Privacy";
import { ShippingPage } from "./pages/Shipping";
import { ProductDetailPage } from "./pages/ProductDetail";
import { Profile } from "./pages/Profile";
import { ProductsPage } from "./pages/Products";
import { Register } from "./pages/Register";
import { ReturnsPage } from "./pages/Returns";
import { ResetPassword } from "./pages/ResetPassword";
import { SupportPage } from "./pages/Support";
import { TermsPage } from "./pages/Terms";
import { HomePage } from "./pages/Home";
import { NotFoundPage } from "./pages/NotFound";

function AuthLoading() {
  return (
    <div className="flex min-h-[40vh] flex-1 flex-col items-center justify-center px-4 text-slate-600">
      Loading…
    </div>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <AuthLoading />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="login" element={<Login />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="reset-password/:token" element={<ResetPassword />} />
          <Route path="register" element={<Register />} />
          <Route path="about-us" element={<AboutPage />} />
          <Route path="contact" element={<Contact />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="shipping" element={<ShippingPage />} />
          <Route path="returns" element={<ReturnsPage />} />
          <Route path="blogs" element={<BlogsPage />} />
          <Route path="blogs/:slug" element={<BlogDetailPage />} />
          <Route
            path="support"
            element={
              <RequireAuth>
                <SupportPage />
              </RequireAuth>
            }
          />
          <Route path="buy-now" element={<BuyNowPage />} />
          <Route path="buy-now/success" element={<BuyNowSuccessPage />} />
          <Route
            path="orders"
            element={
              <RequireAuth>
                <OrdersPage />
              </RequireAuth>
            }
          />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/:productId" element={<ProductDetailPage />} />
          <Route
            path="profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={2500} newestOnTop theme="colored" />
    </>
  );
}
