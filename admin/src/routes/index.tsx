import { Navigate } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { Login } from '@/pages/Login'
import { ForgotPassword } from '@/pages/ForgotPassword'
import { ResetPassword } from '@/pages/ResetPassword'
import { Dashboard } from '@/pages/dashboard/Dashboard'
import { Employees } from '@/pages/customers/Employees'
import { AddEmployee } from '@/pages/customers/AddEmployee'
import { EditEmployee } from '@/pages/customers/EditEmployee'
import { AdminUsers } from '@/pages/users/AdminUsers'
import { Categories } from '@/pages/category'
import { Products } from '@/pages/product'
import { BlogEditorPage, Blogs } from '@/pages/blog'
import { ProductReviewPage } from '@/pages/product_review'
import { Contacts } from '@/pages/contact'
import { OrderDetails, Orders } from '@/pages/order'
import { Coupons } from '@/pages/coupon'
import { InventoryAdjustments } from '@/pages/inventory'
import { Returns } from '@/pages/returns'
import { AuditLogs } from '@/pages/audit'
import { StoreSettings } from '@/pages/settings'
import { RoleManagement } from '@/pages/roles'
import { Subscriptions } from '@/pages/subscription'
import { Profile } from '@/pages/Profile'
import { SupportList } from '@/pages/support/SupportList'
import { SupportChatHistory } from '@/pages/support/SupportChatHistory'
import { Unauthorized } from '@/pages/Unauthorized'

export const routes = [
  { path: '/website', element: <Navigate to="/website/products" replace /> },
  { path: '/website/products', element: <Products /> },
  { path: '/login', element: <Login /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/reset-password/:token', element: <ResetPassword /> },
  { path: '/reset-password', element: <ResetPassword /> },
  {
    path: '/unauthorized',
    element: <Unauthorized />,
  },
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'dashboard/admin',
        element: <Dashboard />,
      },
      {
        path: 'users',
        element: <AdminUsers />,
      },
      {
        path: 'categories',
        element: <Categories />,
      },
      {
        path: 'products',
        element: <Products />,
      },
      {
        path: 'blogs',
        element: <Blogs />,
      },
      {
        path: 'blogs/new',
        element: <BlogEditorPage />,
      },
      {
        path: 'blogs/:blogId/edit',
        element: <BlogEditorPage />,
      },
      {
        path: 'product-reviews',
        element: <ProductReviewPage />,
      },
      {
        path: 'employees',
        element: <Employees />,
      },
      {
        path: 'employees/add',
        element: <AddEmployee />,
      },
      {
        path: 'employees/edit/:employeeId',
        element: <EditEmployee />,
      },
      {
        path: 'profile',
        element: <Profile />,
      },
      {
        path: 'support/tickets',
        element: <SupportList />,
      },
      {
        path: 'contacts',
        element: <Contacts />,
      },
      {
        path: 'subscriptions',
        element: <Subscriptions />,
      },
      {
        path: 'orders',
        element: <Orders />,
      },
      {
        path: 'coupons',
        element: <Coupons />,
      },
      {
        path: 'inventory',
        element: <InventoryAdjustments />,
      },
      {
        path: 'returns',
        element: <Returns />,
      },
      {
        path: 'audit-logs',
        element: <AuditLogs />,
      },
      {
        path: 'settings',
        element: <StoreSettings />,
      },
      {
        path: 'roles',
        element: <RoleManagement />,
      },
      {
        path: 'orders/:orderId',
        element: <OrderDetails />,
      },
      {
        path: 'support/tickets/:ticketId',
        element: <SupportChatHistory />,
      },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
]
