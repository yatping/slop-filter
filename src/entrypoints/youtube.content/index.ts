import { defineContentScript } from 'wxt/utils/define-content-script';
import { youtubeAdapter } from '../../adapters/youtube';
import { Engine } from '../../content/engine';
import {
  addHidden,
  allowAuthor,
  blockAuthor,
  loadDetectorContext,
  rememberLabeledAuthor,
  watchDetectorContext,
} from '../../storage';
import '../../content/style.css';

export default defineContentScript({
  matches: ['*://www.youtube.com/*'],
  runAt: 'document_idle',

  async main(ctx) {
    let context = await loadDetectorContext();

    const engine = new Engine(youtubeAdapter, () => context, {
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
  },
});
