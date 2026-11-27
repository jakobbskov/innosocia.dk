import navigator from './system-navigator/manifest.mjs';
import Navigator from './system-navigator/Workspace.astro';

// Each registration is a manifest and a UI component. No edits to the pages required.
export const modules = [{ ...navigator, Component: Navigator }];
const seen = new Set<string>();
for (const m of modules) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(m.id) || seen.has(m.id) || m.href !== `/vaerktoejer/${m.id}/`) throw new Error(`Ugyldigt modul: ${m.id}`);
  seen.add(m.id);
}
export const availableModules = modules.filter(m => m.enabled && ['beta', 'stable'].includes(m.status));
