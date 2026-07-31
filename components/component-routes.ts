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

export const routeHref = (name: string): string =>
  name === "index" ? "/" : `/${name}`;
