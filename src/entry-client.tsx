import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./App";
import "./styles/index.css";

const root = document.getElementById("root")!;
const app = <BrowserRouter><App /></BrowserRouter>;
/* Production pages arrive prerendered; the dev server sends an empty root.
   The shared 404 page cannot know its URL in advance, so it renders afresh. */
if (root.firstElementChild && !root.dataset.fresh) hydrateRoot(root, app);
else createRoot(root).render(app);
