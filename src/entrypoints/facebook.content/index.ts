import { defineContentScript } from 'wxt/utils/define-content-script';
import { facebookAdapter } from '../../adapters/facebook';
import { runContentScript } from '../../content/run';
import '../../content/style.css';

export default defineContentScript({
  matches: ['*://www.facebook.com/*', '*://web.facebook.com/*'],
  runAt: 'document_idle',
  main: (ctx) => runContentScript(facebookAdapter, ctx),
});
