import './App.css'
import { Route, Routes } from "react-router"
import { Toaster } from 'react-hot-toast'
import { AuthPage } from './pages/auth/AuthPage'
import Home from './pages/user/Home'
import MenuItemDetail from './pages/user/MenuItemDetail'
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './store/store'
import { refreshSession } from './features/auth/authSlice'
import { useEffect } from 'react';
import ProtectedRoute from './components/layout/ProtectedRoute'
import PublicRoute from './components/layout/PublicRoute'
import Profile from './pages/user/Profile'
import { toastOptions } from './utils/toastOptions'
import MainLayout from './components/layout/MainLayout'
import Favorite from './pages/user/Favorite'
import Order from './pages/user/Order'
import Checkout from './pages/user/checkout'
import OrderDetail from './pages/user/OrderDetail'
import Cart from './pages/user/cart'
import AdminCategories from './pages/admin/AdminCategories'
import AdminRoute from './components/layout/AdminRoute'
import AdminLayout from './components/admin/AdminLayout'
import AdminMenu from './pages/admin/AdminMenu'
import AdminOrders from './pages/admin/AdminOrders'
import Dashboard from './pages/admin/Dashbord'

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const status = useSelector((state: RootState) => state.auth.status)

  useEffect(() => {
    if (status === "idle") {
      dispatch(refreshSession());
    }
  }, [dispatch, status])

  return (
    <>
      <Toaster position="top-right" gutter={10} toastOptions={toastOptions} />

      {status === "idle" || status === "loading" ? (
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-gray-900"></div>
        </div>
      ) : (
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />
          </Route>

          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/menu/:id" element={<MenuItemDetail />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/profile" element={<Profile />} />
              <Route path="/favorites" element={<Favorite />} />
              <Route path="/orders" element={<Order />} />
              <Route path="/orders/:id" element={<OrderDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
            </Route>
          </Route>

          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="menu" element={<AdminMenu />} />
              <Route path="categories" element={<AdminCategories />} />
            </Route>
          </Route>

        </Routes>
      )}
    </>
  )
}

export default App