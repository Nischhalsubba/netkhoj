// Official IBM Carbon Web Components. Bundle locally; no remote runtime assets.
import '@carbon/web-components/es/components/search/index.js';
import '@carbon/web-components/es/components/combo-box/index.js';
import '@carbon/web-components/es/components/tile/index.js';
import '@carbon/web-components/es/components/tag/index.js';
import '@carbon/web-components/es/components/select/index.js';
import '@carbon/web-components/es/components/number-input/index.js';
import '@carbon/web-components/es/components/checkbox/index.js';
import '@carbon/web-components/es/components/text-input/index.js';
import '@carbon/web-components/es/components/data-table/index.js';
import '@carbon/web-components/es/components/modal/index.js';
import '@carbon/web-components/es/components/button/index.js';

// Carbon Button does not forward these host ARIA attributes to its shadow button.
// Preserve application-specific accessible labels, toggle state and relationships.
const ariaAttrs=['aria-label','aria-pressed','aria-expanded']; // ID references cannot cross the shadow boundary.
function syncButtonAria(host){if(!host.matches('cds-button'))return;Promise.resolve(host.updateComplete).then(()=>{const inner=host.shadowRoot?.querySelector('[part=button]');if(!inner)return;for(const key of ariaAttrs){if(host.hasAttribute(key))inner.setAttribute(key,host.getAttribute(key));else inner.removeAttribute(key)}});}
const watch=new MutationObserver(records=>{for(const r of records){if(r.type==='attributes')syncButtonAria(r.target);else for(const n of r.addedNodes){if(n.nodeType!==1)continue;syncButtonAria(n);n.querySelectorAll('cds-button').forEach(syncButtonAria)}}});
watch.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:ariaAttrs});document.querySelectorAll('cds-button').forEach(syncButtonAria);

import '@carbon/web-components/es/components/accordion/index.js';

import '@carbon/web-components/es/components/ui-shell/index.js';
import '@carbon/web-components/es/components/notification/index.js';
import '@carbon/web-components/es/components/loading/index.js';

import '@carbon/web-components/es/components/grid/index.js';
import '@carbon/web-components/es/components/multi-select/index.js';
import '@carbon/web-components/es/components/pagination/index.js';
import '@carbon/web-components/es/components/skeleton-text/index.js';
// Close official side navigation on navigation and Escape, preserving the menu trigger.
document.addEventListener('click',e=>{const link=e.target.closest('cds-side-nav-link');if(link){const nav=document.getElementById('shellSideNav');if(nav)nav.expanded=false}});
document.addEventListener('keydown',e=>{const nav=document.getElementById('shellSideNav');if(e.key==='Escape'&&nav?.expanded){e.preventDefault();nav.expanded=false;document.getElementById('shellMenu')?.focus()}});
