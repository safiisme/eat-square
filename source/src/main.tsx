import { createRoot } from "react-dom/client";
import { createRootRoute, createRouter, Outlet, RouterProvider } from "@tanstack/react-router";
import "./styles.css";
import { Route as Index } from "./routes/index";
const root = createRootRoute({ component: Outlet });
const r = (Index as any).update({ id: "/", path: "/", getParentRoute: () => root });
createRoot(document.getElementById("root")!).render(<RouterProvider router={createRouter({ basepath: import.meta.env.BASE_URL, routeTree: root.addChildren([r]) }) as any} />);
