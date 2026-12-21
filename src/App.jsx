import { lazy, Suspense } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider, RequireRole } from "./lib/auth";
import { ThemeProvider } from "./lib/theme";
import { Spinner, ToastProvider } from "./components/ui";
import { IconOrb } from "./components/art";
import { LuCompass } from "react-icons/lu";
import SiteLayout from "./components/SiteLayout";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import About from "./pages/About";
import Track from "./pages/Track";
import OrderStatus from "./pages/OrderStatus";
const StaffLogin = lazy(() => import("./pages/staff/StaffLogin"));
const WaiterDashboard = lazy(() => import("./pages/staff/WaiterDashboard"));
const KitchenDashboard = lazy(() => import("./pages/staff/KitchenDashboard"));
const ManagerDashboard = lazy(() => import("./pages/staff/ManagerDashboard"));

function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-28 text-center">
      <IconOrb icon={LuCompass} size={80} className="mx-auto" />
      <h1 className="mt-4 font-display text-3xl font-bold">This page fell off the skewer</h1>
      <Link to="/" className="btn-primary mt-6">Back home</Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <Suspense fallback={<div className="grid min-h-dvh place-items-center text-ember-500"><Spinner /></div>}>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/about" element={<About />} />
              <Route path="/track" element={<Track />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="/order/:code" element={<OrderStatus />} />
            <Route path="/staff" element={<StaffLogin />} />
            <Route path="/waiter" element={<RequireRole roles={["waiter"]}><WaiterDashboard /></RequireRole>} />
            <Route path="/manager" element={<RequireRole roles={["admin"]}><ManagerDashboard /></RequireRole>} />
            <Route path="/kitchen" element={<RequireRole roles={["chef"]}><KitchenDashboard /></RequireRole>} />
          </Routes>
          </Suspense>
        </ToastProvider>
      </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
