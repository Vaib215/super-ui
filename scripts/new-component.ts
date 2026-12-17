#!/usr/bin/env bun
/** Starts a blank v2 component: `bun run new date-picker`. */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { REGISTRY_V2 } from '../registry/registry.v2';

const ROOT = path.resolve(__dirname, '..');
const name = process.argv[2] ?? '';

const fail = (msg: string): never => {
  console.error(msg);
  process.exit(1);
};

if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name) || ['index', 'add', 'd', 'r'].includes(name) || /^v\d+$/.test(name)) {
  fail('Usage: bun run new <kebab-case-name>');
}

const component = `components/v2/${name}.tsx`;
const page = `app/v2/${name}.tsx`;
/** Unprefixed page, which always shows the newest version. */
const latestPage = `app/${name}.tsx`;
if (Object.hasOwn(REGISTRY_V2, name)) fail(`"${name}" is already registered in v2.`);
for (const f of [component, page]) {
  if (existsSync(path.join(ROOT, f))) fail(`${f} already exists.`);
}

const words = name.split('-').map((w) => w[0].toUpperCase() + w.slice(1));
const Name = words.join('');
const title = words.join(' ');

const registryPath = path.join(ROOT, 'registry/registry.v2.ts');
const registry = await readFile(registryPath, 'utf8');
if (!registry.endsWith('};\n')) fail('registry/registry.v2.ts must end with "};".');

const files: Record<string, string> = {
  [component]: `import { Text, View, type ViewProps } from 'tamagui';

export type ${Name}Props = ViewProps;

export function ${Name}(props: ${Name}Props) {
  return (
    <View {...props}>
      <Text color="color12">${title}</Text>
    </View>
  );
}
`,
  [page]: `import { Platform, ScrollView } from 'react-native';
import { Text, View, YStack } from 'tamagui';

import { ComponentPreview } from '@/components/ui/component-preview';
import { InstallCommand } from '@/components/ui/install-command';
import { ${Name} } from '@/components/v2/${name}';

export default function ${Name}Showcase() {
  const origin =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : 'https://your-app-url';

  return (
    <View flex={1} backgroundColor="background">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
        <YStack gap="3" marginBottom="5">
          <Text fontSize={32} fontWeight="700" color="color12">
            ${title}
          </Text>
        </YStack>

        <YStack gap="3" marginBottom="5">
          <Text fontSize={20} fontWeight="600" color="color12">
            Installation
          </Text>
          <InstallCommand command={\`curl -fsSL \${origin}/v2/add | sh -s ${name}\`} />
          <Text fontSize={12} color="color10">
            Writes <Text fontFamily="mono">${component}</Text> into your project.
            Requires <Text fontFamily="mono">tamagui</Text>.
          </Text>
        </YStack>

        <YStack gap="7">
          <ComponentPreview title="Default" code={\`<${Name} />\`}>
            <${Name} />
          </ComponentPreview>
        </YStack>
      </ScrollView>
    </View>
  );
}
`,
};

for (const [file, content] of Object.entries(files)) {
  await mkdir(path.dirname(path.join(ROOT, file)), { recursive: true });
  await writeFile(path.join(ROOT, file), content);
}

await writeFile(
  path.join(ROOT, latestPage),
  `// Latest version of this page.\nexport { default } from '@/app/v2/${name}';\n`
);

await writeFile(
  registryPath,
  `${registry.slice(0, -'};\n'.length)}  '${name}': {
    files: [{ path: '${component}' }],
    dependencies: ['tamagui'],
    description: 'TODO: one line shown in the docs.',
    example: \`import { ${Name} } from '@/components/v2/${name}';

<${Name} />\`,
  },
};
`
);

console.log(`Created ${component}\nCreated ${page}\nPointed /${name} at v2\nRegistered "${name}" in registry/registry.v2.ts`);
