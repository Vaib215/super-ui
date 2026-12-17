import { publicOrigin } from '@/registry/origin';
import { REGISTRY, type RegistryEntry } from '@/registry/registry';
import { REGISTRY_V2 } from '@/registry/registry.v2';

type Registry = Record<string, RegistryEntry>;

/** Oldest first. v1 installs to components/ui, later versions to components/<version>. */
export const VERSIONS = { v1: REGISTRY, v2: REGISTRY_V2 } satisfies Record<string, Registry>;
export type Version = keyof typeof VERSIONS;
export const VERSION_NAMES = Object.keys(VERSIONS) as Version[];

export const isVersion = (v: string): v is Version => Object.hasOwn(VERSIONS, v);

/** The newest version of every component. Served by the unversioned URLs. */
const LATEST: Registry = Object.assign({}, ...Object.values(VERSIONS));

/** Newest version that ships `name`. */
export const latestVersionOf = (name: string): Version | undefined =>
  VERSION_NAMES.findLast((v) => Object.hasOwn(VERSIONS[v], name));

export type RegistryContext = {
  /** Undefined on the unversioned URLs. */
  version?: Version;
  registry: Registry;
  origin: string;
  /** Origin plus the version prefix, so generated links stay on the same version. */
  base: string;
};

/** Picks the registry for a request. Returns null when the version doesn't exist. */
export function resolveRegistry(req: Request, version?: string): RegistryContext | null {
  const origin = publicOrigin(req);
  if (version === undefined) return { registry: LATEST, origin, base: origin };
  if (!isVersion(version)) return null;
  return { version, registry: VERSIONS[version], origin, base: `${origin}/${version}` };
}

/** Looks up a component by own key, so names like "constructor" don't match. */
export const findEntry = (registry: Registry, name: string): RegistryEntry | undefined =>
  Object.hasOwn(registry, name) ? registry[name] : undefined;

export function notFoundMessage(ctx: RegistryContext, name: string): string {
  const other = latestVersionOf(name);
  if (ctx.version && other) {
    return `${name} is not in ${ctx.version}. It is available in ${other}: curl -fsSL ${ctx.origin}/${other}/add | sh -s ${name}`;
  }
  return `Component ${name.replace(/[^\w-]/g, '')} not found. Available: ${Object.keys(ctx.registry).sort().join(', ')}`;
}
