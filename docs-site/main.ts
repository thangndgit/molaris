import { VERSION } from '../src/index';

const el = document.querySelector('#version');
if (el) el.textContent = `v${VERSION}`;
