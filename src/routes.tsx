import { lazy, type ComponentType, type ReactElement } from "react";
import { consultations, courses, programmes } from "./data";

const page = <M,>(load: () => Promise<M>, name: keyof M): ReactElement => {
  const C = lazy(async () => ({ default: (await load())[name] as ComponentType }));
  return <C />;
};
const home = () => import("./pages/public/Home");
const discover = () => import("./pages/public/Discover");
const details = () => import("./pages/public/Details");
const info = () => import("./pages/public/Info");
const orgs = () => import("./pages/public/Organisations");
const learn = () => import("./pages/learn/Learn");
const studio = () => import("./pages/studio/Content");
const work = () => import("./pages/studio/Work");
const trust = () => import("./pages/studio/Profile");
const money = () => import("./pages/studio/Money");
const poster = () => import("./pages/studio/Poster");

export type RouteDef = { path: string; element: ReactElement };
export const publicRoutes: RouteDef[] = [
  { path: "", element: page(home, "Home") },
  { path: "explore", element: page(discover, "Explore") },
  { path: "courses", element: page(discover, "Courses") },
  { path: "courses/:id", element: page(details, "CourseDetails") },
  { path: "experts", element: page(discover, "Consultations") },
  { path: "experts/:id", element: page(details, "ConsultationDetails") },
  { path: "live", element: page(discover, "Live") },
  { path: "recorded", element: page(discover, "Recorded") },
  { path: "organisations", element: page(orgs, "Organisations") },
  { path: "about", element: page(info, "About") },
  { path: "trust", element: page(info, "Trust") },
  { path: "faq", element: page(info, "Faq") },
  { path: "contact", element: page(info, "Contact") },
  { path: "workspace", element: page(info, "Workspace") },
  { path: "*", element: page(info, "NotFound") },
];
export const learnRoutes: RouteDef[] = [
  { path: "", element: page(learn, "Dashboard") },
  { path: "courses", element: page(learn, "MyCourses") },
  { path: "courses/:id", element: page(learn, "ProgrammeRoom") },
  { path: "sessions", element: page(learn, "Sessions") },
  { path: "recorded", element: page(learn, "RecordedLectures") },
  { path: "experts", element: page(learn, "SavedExperts") },
  { path: "certificates", element: page(learn, "Certificates") },
  { path: "notifications", element: page(learn, "Notifications") },
  { path: "settings", element: page(learn, "Settings") },
];
export const studioRoutes: RouteDef[] = [
  { path: "", element: page(studio, "Overview") },
  { path: "courses", element: page(studio, "MyContent") },
  { path: "courses/new", element: page(studio, "CreateCourse") },
  { path: "sessions", element: page(studio, "MySessions") },
  { path: "poster", element: page(poster, "PosterPage") },
  { path: "opportunities", element: page(work, "Opportunities") },
  { path: "offers", element: page(work, "Offers") },
  { path: "bookings", element: page(work, "Bookings") },
  { path: "learners", element: page(work, "Learners") },
  { path: "profile", element: page(trust, "PublicProfile") },
  { path: "verification", element: page(trust, "Verification") },
  { path: "recommendation", element: page(trust, "Recommendation") },
  { path: "notifications", element: page(trust, "StudioNotifications") },
  { path: "finance", element: page(money, "Finance") },
  { path: "payments", element: page(money, "Payments") },
  { path: "invoices", element: page(money, "Invoices") },
  { path: "settings", element: page(money, "StudioSettings") },
];
const join = (base: string, r: RouteDef) => [base, r.path].filter(Boolean).join("/");
const isStatic = (p: string) => !/[:*]/.test(p);
/** Everything the build turns into HTML. Workspace pages are prerendered as shells and marked noindex. */
export const prerenderPaths = [
  ...publicRoutes.map((r) => `/${r.path}`).filter(isStatic),
  ...programmes.map((p) => `/courses/${p.id}`), ...courses.map((c) => `/courses/${c.id}`), ...consultations.map((c) => `/experts/${c.id}`),
  ...learnRoutes.map((r) => `/${join("learn", r)}`).filter(isStatic), ...programmes.map((p) => `/learn/courses/${p.id}`),
  ...studioRoutes.map((r) => `/${join("studio", r)}`).filter(isStatic),
];
