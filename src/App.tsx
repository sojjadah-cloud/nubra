import { LazyMotion, MotionConfig } from "motion/react";
import { Component, Suspense, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { Outlet, Route, Routes, useLocation, useNavigationType } from "react-router";
import { Icon } from "./components/Icon";
import { DemoStrip, Footer, Header } from "./components/site";
import { TileSprite } from "./components/Tiles";
import { Toaster } from "./components/toast";
import { Skeleton } from "./components/ui";
import { WorkspaceLayout } from "./components/workspace";
import { LangProvider, useLang, usePath } from "./lib/i18n";
import { useStore } from "./lib/store";
import { learnRoutes, publicRoutes, studioRoutes } from "./routes";

const motionFeatures = () => import("./lib/motion").then((mod) => mod.default);
const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** New pages start at the top with focus on the content; Back returns to the previous position. */
function Navigation() {
  const { key, state, hash } = useLocation();
  const path = usePath();
  const type = useNavigationType();
  const { lang, dir } = useLang();
  const positions = useRef(new Map<string, number>());
  const first = useRef(true);
  const lastPath = useRef(path);
  useIsoLayout(() => { document.documentElement.lang = lang; document.documentElement.dir = dir; }, [lang, dir]);
  useEffect(() => { if (!first.current) try { localStorage.setItem("nubra.lang", lang); } catch { /* storage blocked */ } }, [lang]);
  useEffect(() => {
    const save = () => positions.current.set(key, scrollY);
    addEventListener("scroll", save, { passive: true });
    return () => removeEventListener("scroll", save);
  }, [key]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const samePage = lastPath.current === path;
    lastPath.current = path;
    if ((state as { keepScroll?: boolean } | null)?.keepScroll || hash) return;
    if (type === "POP") { const y = positions.current.get(key) ?? 0; requestAnimationFrame(() => scrollTo({ top: y, behavior: "instant" })); return; }
    if (samePage) return;
    scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [key, path, type, state, hash]);
  return null;
}
function PublicLayout() {
  const path = usePath();
  const { t } = useLang();
  const initial = useRef(path);
  return (
    <>
      <a className="skip" href="#main">{t("تخطَّ إلى المحتوى", "Skip to content")}</a>
      <DemoStrip /><Header />
      <main id="main" tabIndex={-1}><div key={path} className={path === initial.current ? "page" : "page page-enter"}><Suspense fallback={<Skeleton />}><Outlet /></Suspense></div></main>
      <Footer />
    </>
  );
}
class ErrorBoundary extends Component<{ children: ReactNode; message: string; action: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main id="main" className="wrap empty empty-page"><span className="empty-icon"><Icon name="alert" size={24} /></span><h1>{this.props.message}</h1><button type="button" className="btn btn-primary btn-md" onClick={() => location.reload()}>{this.props.action}</button></main>;
  }
}
function Shell() {
  const { t } = useLang();
  const { settings } = useStore();
  useEffect(() => { if (settings.reduceMotion) document.documentElement.dataset.motion = "reduce"; else delete document.documentElement.dataset.motion; }, [settings.reduceMotion]);
  const tree = (
    <>
      <Route path="learn" element={<WorkspaceLayout role="learner" />}>{learnRoutes.map((r) => <Route key={r.path} path={r.path} element={r.element} />)}</Route>
      <Route path="studio" element={<WorkspaceLayout role="expert" />}>{studioRoutes.map((r) => <Route key={r.path} path={r.path} element={r.element} />)}</Route>
      <Route element={<PublicLayout />}>{publicRoutes.map((r) => <Route key={r.path} path={r.path} element={r.element} />)}</Route>
    </>
  );
  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? "always" : "user"}>
      <LazyMotion features={motionFeatures} strict>
        <ErrorBoundary message={t("تعذّر عرض هذه الصفحة", "This page could not be shown")} action={t("أعد التحميل", "Reload")}>
          <Navigation /><TileSprite />
          <Routes><Route path="/">{tree}</Route><Route path="/en">{tree}</Route></Routes>
          <Toaster />
        </ErrorBoundary>
      </LazyMotion>
    </MotionConfig>
  );
}
export const App = () => <LangProvider><Shell /></LangProvider>;
