import { resolveRegistry } from '@/registry/versions';

export async function GET(req: Request, { version }: { version?: string } = {}) {
  const ctx = resolveRegistry(req, version);
  if (!ctx) return new Response('echo "Unknown version" >&2\nexit 1\n', { status: 404 });
  const baseUrl = ctx.base;
  const components = Object.keys(ctx.registry).sort();
  const componentsShellList = components.join(' ');

  const script = `#!/bin/sh
set -e

if [ -t 1 ] && [ -z "$NO_COLOR" ]; then
  BOLD='\\033[1m'; DIM='\\033[2m'; RED='\\033[31m'; GREEN='\\033[32m'
  YELLOW='\\033[33m'; CYAN='\\033[36m'; MAGENTA='\\033[35m'; RESET='\\033[0m'
else
  BOLD=''; DIM=''; RED=''; GREEN=''; YELLOW=''; CYAN=''; MAGENTA=''; RESET=''
fi

BASE_URL="${baseUrl}"
COMPONENTS="${componentsShellList}"

resolve_name() {
  needle="$1"
  idx=1
  for c in $COMPONENTS; do
    if [ "$needle" = "$idx" ] || [ "$needle" = "$c" ]; then
      printf '%s' "$c"
      return 0
    fi
    idx=$((idx + 1))
  done
  return 1
}

install_component() {
  name="$1"
  resolved=$(resolve_name "$name") || {
    printf "  %b✗%b unknown component: %b%s%b\\n" "$RED" "$RESET" "$BOLD" "$name" "$RESET" >&2
    printf "  %bavailable:%b %s\\n" "$DIM" "$RESET" "$COMPONENTS" >&2
    return 1
  }
  printf "  %b→%b %s\\n" "$CYAN" "$RESET" "$resolved"
  curl -fsSL "$BASE_URL/add/$resolved" | sh
}

banner() {
  printf "\\n"
  printf "  %bSuper UI%b  %b— component library${ctx.version ? ` ${ctx.version}` : ''}%b\\n" "$BOLD" "$RESET" "$DIM" "$RESET"
  printf "\\n"
}

# ── arg-driven mode ──────────────────────────────────────────────
if [ "$#" -gt 0 ]; then
  banner
  for arg in "$@"; do
    case "$arg" in
      all)
        for c in $COMPONENTS; do install_component "$c"; done
        ;;
      -h|--help|help)
        printf "  %busage%b\\n" "$BOLD" "$RESET"
        printf "    curl -fsSL %s | sh                  %binteractive picker%b\\n" "$BASE_URL/add" "$DIM" "$RESET"
        printf "    curl -fsSL %s | sh -s <name>...     %binstall one or more%b\\n" "$BASE_URL/add" "$DIM" "$RESET"
        printf "    curl -fsSL %s | sh -s all           %binstall everything%b\\n\\n" "$BASE_URL/add" "$DIM" "$RESET"
        printf "  %bcomponents%b\\n" "$BOLD" "$RESET"
        for c in $COMPONENTS; do printf "    %s\\n" "$c"; done
        printf "\\n"
        exit 0
        ;;
      *)
        install_component "$arg"
        ;;
    esac
  done
  printf "\\n  %b✓%b done\\n\\n" "$GREEN" "$RESET"
  exit 0
fi

# ── interactive mode ─────────────────────────────────────────────
if [ ! -r /dev/tty ]; then
  printf "%b✗%b No tty for interactive mode.\\n" "$RED" "$RESET" >&2
  printf "%bUse:%b curl -fsSL %s | sh -s <component>\\n" "$DIM" "$RESET" "$BASE_URL/add" >&2
  printf "%bAvailable:%b %s\\n" "$DIM" "$RESET" "$COMPONENTS" >&2
  exit 1
fi

banner
printf "  %bavailable components%b\\n\\n" "$BOLD" "$RESET"
i=1
for c in $COMPONENTS; do
  printf "    %b%d)%b  %s\\n" "$CYAN" "$i" "$RESET" "$c"
  i=$((i + 1))
done
printf "\\n  %bselect:%b numbers or names, space-separated. %b'all'%b or %b'q'%b\\n" "$DIM" "$RESET" "$BOLD" "$RESET" "$BOLD" "$RESET"
printf "  %b❯%b " "$MAGENTA" "$RESET"
read -r choice < /dev/tty

case "$choice" in
  ""|q|Q|quit|exit)
    printf "  %baborted%b\\n\\n" "$DIM" "$RESET"
    exit 0
    ;;
  all)
    selected="$COMPONENTS"
    ;;
  *)
    selected=""
    for n in $choice; do
      match=$(resolve_name "$n") || {
        printf "  %b!%b ignoring %b%s%b\\n" "$YELLOW" "$RESET" "$BOLD" "$n" "$RESET" >&2
        continue
      }
      selected="$selected $match"
    done
    ;;
esac

if [ -z "$selected" ]; then
  printf "  %b✗%b nothing selected\\n\\n" "$RED" "$RESET" >&2
  exit 1
fi

printf "\\n"
for c in $selected; do
  install_component "$c"
done
printf "\\n  %b✓%b done\\n\\n" "$GREEN" "$RESET"
`;

  return new Response(script, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
