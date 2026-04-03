import React from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { StoreProvider } from './context/StoreContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';
import { featureFlags } from './config/features';
import { Home } from './pages/Home';
import { MarketplacePage } from './pages/MarketplacePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminLayout } from './components/layout/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { CategoryManagement } from './pages/admin/CategoryManagement';
import { ProductManagement } from './pages/admin/ProductManagement';
import { OrderManagement } from './pages/admin/OrderManagement';

const VisualSearchPage = React.lazy(() =>
  import('./pages/VisualSearchPage').then((module) => ({ default: module.VisualSearchPage }))
);
const AITrainingPage = React.lazy(() =>
  import('./pages/admin/AITrainingPage').then((module) => ({ default: module.AITrainingPage }))
);
const DatasetManagement = React.lazy(() =>
  import('./pages/admin/DatasetManagement').then((module) => ({ default: module.DatasetManagement }))
);
const FloatingStylistButton = React.lazy(() =>
  import('./components/chat/FloatingStylistButton').then((module) => ({ default: module.FloatingStylistButton }))
);
const StylistDrawer = React.lazy(() =>
  import('./components/chat/StylistDrawer').then((module) => ({ default: module.StylistDrawer }))
);

function LoadingShell() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
      {t('common.loading')}
    </div>
  );
}

function SettingsPlaceholder() {
  const { t } = useTranslation();
  return <div className="p-6">{t('admin.settingsComingSoon')}</div>;
}

function AIEntrySurface({
  chatOpen,
  onOpenChat,
  onCloseChat,
}: {
  chatOpen: boolean;
  onOpenChat: () => void;
  onCloseChat: () => void;
}) {
  const location = useLocation();

  const hideFloatingButton =
    location.pathname.startsWith('/admin') ||
    location.pathname === '/login' ||
    location.pathname === '/register';

  return (
    <>
      {!hideFloatingButton && <FloatingStylistButton onClick={onOpenChat} />}
      <StylistDrawer isOpen={chatOpen} onClose={onCloseChat} />
    </>
  );
}

export function App() {
  const [chatOpen, setChatOpen] = React.useState(false);

  return (
    <ThemeProvider>
      <NotificationProvider>
        <StoreProvider>
          <AuthProvider>
            <CartProvider>
              <Router>
                <React.Suspense fallback={<LoadingShell />}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/products" element={<MarketplacePage />} />
                    <Route path="/marketplace" element={<MarketplacePage />} />
                    <Route path="/product/:id" element={<ProductDetailPage />} />
                    <Route
                      path="/cart"
                      element={
                        <ProtectedRoute>
                          <CartPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    <Route
                      path="/order/:id"
                      element={
                        <ProtectedRoute>
                          <OrderTrackingPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/checkout"
                      element={
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/orders"
                      element={
                        <ProtectedRoute>
                          <Navigate to="/profile?tab=orders" replace />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/visual-search"
                      element={<VisualSearchPage />}
                    />

                    <Route path="/concierge" element={<Navigate to="/marketplace" replace />} />
                    <Route path="/insights" element={<Navigate to="/marketplace" replace />} />
                    <Route path="/consignment" element={<Navigate to="/marketplace" replace />} />
                    <Route path="/investors" element={<Navigate to="/" replace />} />
                    <Route path="/sustainability" element={<Navigate to="/" replace />} />
                    <Route path="/careers" element={<Navigate to="/" replace />} />
                    <Route path="/news" element={<Navigate to="/" replace />} />
                    <Route path="/shipping" element={<Navigate to="/" replace />} />
                    <Route path="/authentication" element={<Navigate to="/" replace />} />
                    <Route path="/returns" element={<Navigate to="/" replace />} />
                    <Route path="/terms" element={<Navigate to="/" replace />} />
                    <Route path="/privacy" element={<Navigate to="/" replace />} />
                    <Route path="/cookies" element={<Navigate to="/" replace />} />

                    <Route
                      path="/admin"
                      element={
                        <AdminRoute>
                          <AdminLayout />
                        </AdminRoute>
                      }
                    >
                      <Route index element={<AdminDashboard />} />
                      <Route path="categories" element={<CategoryManagement />} />
                      <Route path="products" element={<ProductManagement />} />
                      <Route path="orders" element={<OrderManagement />} />
                      {featureFlags.ai && <Route path="ai-training" element={<AITrainingPage />} />}
                      {featureFlags.ai && <Route path="datasets" element={<DatasetManagement />} />}
                      <Route path="settings" element={<SettingsPlaceholder />} />
                    </Route>

                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>

                  {featureFlags.aiUi && (
                    <AIEntrySurface
                      chatOpen={chatOpen}
                      onOpenChat={() => setChatOpen(true)}
                      onCloseChat={() => setChatOpen(false)}
                    />
                  )}
                </React.Suspense>
              </Router>
            </CartProvider>
          </AuthProvider>
        </StoreProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
}
