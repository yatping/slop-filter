import type { ContentScriptContext } from 'wxt/utils/content-script-context';
import type { PlatformAdapter } from '../adapters/types';
import {
  addHidden,
  allowAuthor,
  blockAuthor,
  loadDetectorContext,
  rememberLabeledAuthor,
  watchDetectorContext,
} from '../storage';
import { Engine } from './engine';

/** Shared body of every site's content script: load settings, start the engine, keep it in sync. */
export async function runContentScript(adapter: PlatformAdapter, ctx: ContentScriptContext): Promise<void> {
  let context = await loadDetectorContext();
  document.documentElement.dataset.slopFilterPlatform = adapter.platform;

  const engine = new Engine(adapter, () => context, {
    block: (key, name) => void blockAuthor(key, name),
    allow: (key, name) => void allowAuthor(key, name),
    labeledAuthorSeen: (key, name) => void rememberLabeledAuthor(key, name),
    hidden: (count) => void addHidden(count),
  });

  const unwatch = watchDetectorContext(async () => {
    context = await loadDetectorContext();
    engine.rescanAll();
  });

  engine.start();
  ctx.onInvalidated(() => {
    unwatch();
    engine.stop();
  });
}
