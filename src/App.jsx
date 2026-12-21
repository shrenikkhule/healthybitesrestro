import { lazy, Suspense } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider, RequireRole } from "./lib/auth";
import { ThemeProvider } from "./lib/theme";
import { Spinner, ToastProvider } from "./components/ui";
import { Steam } from "./components/art";
import { PHOTOS } from "./lib/image";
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
    <section className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
      <div className="dark relative overflow-hidden rounded-[2.25rem] bg-[#0b0a09] px-8 py-20 text-center text-fg sm:py-28">
        <img src={PHOTOS.paneer.sm} alt="" className="absolute inset-0 h-full w-full animate-ken object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-[#0b0a09]/70 to-[#0b0a09]/40" />
        <Steam className="absolute inset-x-[25%] top-0 h-[70%]" blur={20} />
        <div className="relative">
          <p className="font-display text-8xl font-bold tracking-tighter sm:text-9xl">
            4<span className="text-gradient px-1">0</span>4
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold">This page fell off the skewer</h1>
          <p className="mx-auto mt-2 max-w-sm text-muted">The link may be old or mistyped. The food is still hot, though.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary">Back home</Link>
            <Link to="/menu" className="btn-ghost text-white">See the menu</Link>
          </div>
        </div>
      </div>
    </section>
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
