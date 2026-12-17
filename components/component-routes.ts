import { REGISTRY_V2 } from "@/registry/registry.v2";

export type ComponentRoute = { name: string; title: string };

export const COMPONENT_ROUTES: ComponentRoute[] = [
  { name: "index", title: "Home" },
  { name: "input", title: "Input" },
  { name: "otp-input", title: "OTP Input" },
  { name: "button", title: "Button" },
  { name: "checkbox", title: "Checkbox" },
  { name: "radio", title: "Radio" },
  { name: "switch", title: "Switch" },
  { name: "sheet", title: "Sheet" },
  { name: "tabs", title: "Tabs" },
  { name: "auto-progress-button", title: "Auto Progress Button" },
  { name: "signature", title: "Signature" },
  { name: "numpad", title: "Numpad" },
  { name: "stepper", title: "Stepper" },
  { name: "menu-list", title: "Menu List" },
  { name: "accordion", title: "Accordion" },
  { name: "typography", title: "Typography" },
  { name: "avatar", title: "Avatar" },
  { name: "circular-text", title: "Circular Text" },
  { name: "pulse-blink", title: "Pulse Blink" },
  { name: "sliding-number", title: "Sliding Number" },
  { name: "table", title: "Table" },
  { name: "timeline", title: "Timeline" },
  { name: "badge", title: "Badge" },
  { name: "algo-card", title: "Algo Card" },
  { name: "graph", title: "Graph" },
  { name: "bar-graph", title: "Bar Graph" },
  { name: "cumulative-graph", title: "Cumulative Graph" },
  { name: "calendar-graph", title: "Calendar Graph" },
  { name: "pill-graph", title: "Pill Graph" },
];

const titleCase = (slug: string) =>
  slug.replace(/(^|-)(\w)/g, (_, dash, c) => (dash ? " " : "") + c.toUpperCase());

/** v2 pages live in app/v2. Every registered v2 component gets a nav entry. */
export const COMPONENT_ROUTES_V2: ComponentRoute[] = [
  { name: "v2/index", title: "Home" },
  ...Object.keys(REGISTRY_V2).map((slug) => ({
    name: `v2/${slug}`,
    title:
      COMPONENT_ROUTES.find((r) => r.name === slug)?.title ?? titleCase(slug),
  })),
];

/** Unprefixed pages show the newest version of every component, matching /add. */
const LATEST_ROUTES: ComponentRoute[] = [
  ...COMPONENT_ROUTES,
  ...COMPONENT_ROUTES_V2.map((r) => ({ ...r, name: r.name.slice(3) })).filter(
    (r) => !COMPONENT_ROUTES.some((v1) => v1.name === r.name)
  ),
];

/** In dropdown order; the first one is the default. */
export const ROUTES = {
  latest: LATEST_ROUTES,
  v2: COMPONENT_ROUTES_V2,
  v1: COMPONENT_ROUTES.map((r) => ({ ...r, name: `v1/${r.name}` })),
};
export type RouteVersion = keyof typeof ROUTES;

export const routeHref = (name: string): string =>
  `/${name.replace(/\/?index$/, "")}`;

export const versionFromPath = (pathname: string): RouteVersion =>
  (pathname.match(/^\/(v1|v2)(?=\/|$)/)?.[1] as RouteVersion) ?? "latest";

/** The same component in another version, or that version's home. */
export const switchVersionHref = (
  pathname: string,
  to: RouteVersion
): string => {
  const slug = pathname.replace(/^\/v[12](?=\/|$)/, "").slice(1) || "index";
  const prefix = to === "latest" ? "" : `${to}/`;
  const exists = ROUTES[to].some((r) => r.name === prefix + slug);
  return routeHref(prefix + (exists ? slug : "index"));
};
