import { publicOrigin } from '@/registry/origin';

export async function GET(req: Request) {
  const base = publicOrigin(req);

  const body = `---
name: super-ui
description: Install and use components from the Super UI library (${base}) — a copy-paste React Native + Expo + Tamagui v3 component library. Use when the user asks for a Super UI component, references ${new URL(base).host}, or wants to add UI to an Expo project: buttons, text links, inputs, phone, OTP/PIN and amount inputs, a numpad, option lists, checkboxes, radios, switches, chips, segmented controls, tab bars, sheets, video sheets and story viewers, tabs, steppers, carousels, progress bars, rings and checklists, spinners and loaders, success checks, stat strips, metrics, rolling numbers, plan cards, detail, icon and grouped lists, profile and hero headers, callouts, media cards, attention shakes, charts (graphs, line, scenario and projection charts, period trackers, range tracks) or a full onboarding flow.
---

# Super UI

Super UI is a copy-paste component library (similar to shadcn/ui) for **React Native + Expo + Tamagui v3**. Each component is a single file written into the user's project — there is no runtime package to depend on.

Library home: \`${base}\`

Two versions ship side by side. v1 is the original set (forms, sheets, graphs). v2 adds onboarding-flow and app-screen components (phone, OTP/PIN and amount entry, numpad, option lists, segmented controls, tab bars, sheets, video sheets and story viewers, progress checklists, rings and target progress, loaders, success checks, metrics, rolling numbers, plan cards, detail, icon and grouped lists, profile and hero headers, callouts, media cards, line, scenario and projection charts, range tracks). Unversioned URLs serve the newest version of each component.

## Discover components

Fetch the index when you need to know what's available or want a one-line summary of every component:

\`\`\`sh
curl -fsSL ${base}/llms.txt
\`\`\`

For full library documentation as a single markdown file:

\`\`\`sh
curl -fsSL ${base}/d
\`\`\`

For one component's docs (description, install command, deps, usage example, full source) as markdown:

\`\`\`sh
curl -fsSL ${base}/d/<component>.md
\`\`\`

The \`.md\` suffix is optional but preferred — it makes the intent explicit.

## Install a component

Run the install script with the component name(s):

\`\`\`sh
curl -fsSL ${base}/add | sh -s <component>
\`\`\`

Multiple at once:

\`\`\`sh
curl -fsSL ${base}/add | sh -s button input stepper
\`\`\`

The script writes files into \`components/ui/<name>.tsx\` for v1 or \`components/v2/<name>.tsx\` for v2 (plus any companions) in the current working directory. It does not install npm dependencies — read the component's markdown doc for the dependency list and run \`bunx expo install <pkg>\` separately.

## Recommended workflow

When the user asks for a Super UI component:

1. Fetch its markdown doc via \`curl -fsSL ${base}/d/<name>.md\` so you see the current source, deps, and usage snippet.
2. Run \`bunx expo install <deps>\` for any listed dependencies the project doesn't already have.
3. Run \`curl -fsSL ${base}/add | sh -s <name>\` from the project root to drop the file(s) in.
4. Import from \`@/components/ui/<name>\` (v1) or \`@/components/v2/<name>\` (v2) and use it per the example in the doc.

If the user is just exploring ("what components are there?", "show me the library"), curl \`${base}/llms.txt\` first — it's the smallest, fastest response.

## Conventions to remember

- v1 components live at \`components/ui/<name>.tsx\`, v2 at \`components/v2/<name>.tsx\` — kebab-case file names. Both can coexist.
- \`/add\` and \`/d\` serve the newest version of each component. Pin a version with \`/v1/add\` or \`/v2/add\` (same for \`/d\` and \`/llms.txt\`). Check the \`Version\` and \`Files\` lines in the component's doc for the import path.
- All components are **Tamagui v3**: tokens have no \`$\` prefix (\`px="4"\`, \`bg="color12"\`), state/media styles are flat clauses on the property (\`bg="color3 hover:color4 press:color5"\`, \`p="4 sm:6"\`) instead of \`hoverStyle\`/\`pressStyle\`/\`$sm\`, and animation uses the \`transition\` prop (e.g. \`transition="smooth"\`), **not** \`animation\`.
- \`@tamagui/lucide-icons-2\` still pins the Tamagui v2 runtime. Add \`"overrides": { "@tamagui/core": "3.3.3", "@tamagui/web": "3.3.3", "@tamagui/helpers-icon": "3.3.3" }\` to \`package.json\` (or the equivalent \`resolutions\`) so only one Tamagui runtime is installed.
- Targets iOS, Android, and web from a single source.
- Install native packages with \`bunx expo install <pkg>\` (not \`npm install\`) so Expo can pin compatible versions.
`;

  return new Response(body, {
    headers: { 'content-type': 'text/markdown; charset=utf-8' },
  });
}
