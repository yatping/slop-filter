import { defineContentScript } from 'wxt/utils/define-content-script';
import { youtubeAdapter } from '../../adapters/youtube';
import { runContentScript } from '../../content/run';
import '../../content/style.css';

export default defineContentScript({
  matches: ['*://www.youtube.com/*'],
  runAt: 'document_idle',
  main: (ctx) => runContentScript(youtubeAdapter, ctx),
});
