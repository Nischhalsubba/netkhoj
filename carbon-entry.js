// Official IBM Carbon Web Components. Bundle locally; no remote runtime assets.
import '@carbon/web-components/es/components/search/index.js';
import '@carbon/web-components/es/components/combo-box/index.js';
import '@carbon/web-components/es/components/tile/index.js';
import '@carbon/web-components/es/components/breadcrumb/index.js';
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
function syncButtonAria(host){if(!host.matches('cds-button,cds-icon-button'))return;Promise.resolve(host.updateComplete).then(()=>{const inner=host.shadowRoot?.querySelector('[part=button]');if(!inner)return;for(const key of ariaAttrs){if(host.hasAttribute(key))inner.setAttribute(key,host.getAttribute(key));else inner.removeAttribute(key)}});}
const watch=new MutationObserver(records=>{for(const r of records){if(r.type==='attributes')syncButtonAria(r.target);else for(const n of r.addedNodes){if(n.nodeType!==1)continue;syncButtonAria(n);n.querySelectorAll('cds-button,cds-icon-button').forEach(syncButtonAria)}}});
watch.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:ariaAttrs});document.querySelectorAll('cds-button,cds-icon-button').forEach(syncButtonAria);

import '@carbon/web-components/es/components/accordion/index.js';

import '@carbon/web-components/es/components/ui-shell/index.js';
import '@carbon/web-components/es/components/notification/index.js';
import '@carbon/web-components/es/components/loading/index.js';

import '@carbon/web-components/es/components/grid/index.js';
import '@carbon/web-components/es/components/multi-select/index.js';
import '@carbon/web-components/es/components/pagination/index.js';
import '@carbon/web-components/es/components/skeleton-text/index.js';
// Close official side navigation on navigation and Escape, preserving the menu trigger.
document.addEventListener('cds-header-menu-button-toggled',e=>{if(e.target.id!=='shellMenu')return;const nav=document.getElementById('shellSideNav');if(nav)nav.expanded=!!e.target.active});
function closeShellNav(){const nav=document.getElementById('shellSideNav'),menu=document.getElementById('shellMenu');if(nav)nav.expanded=false;if(menu)menu.active=false}
document.addEventListener('click',e=>{if(e.target.closest('cds-side-nav-link'))closeShellNav()});
document.addEventListener('keydown',e=>{const nav=document.getElementById('shellSideNav');if(e.key==='Escape'&&nav?.expanded){e.preventDefault();closeShellNav();document.getElementById('shellMenu')?.focus()}});

import '@carbon/web-components/es/components/textarea/index.js';
import '@carbon/web-components/es/components/icon-button/index.js';
import '@carbon/web-components/es/components/tooltip/index.js';
import Close16 from '@carbon/icons/es/close/16.js';
// Carbon v2 custom controls are not native form-associated elements. Preserve
// required, range, length, URL and consent rules explicitly before API handlers.
const fields=form=>[...form.querySelectorAll('[data-secure-field]')];
function validateField(field){
 if(field.disabled)return true;
 const checkbox=field.matches('cds-checkbox'),value=String(field.value??''),required=field.hasAttribute('required');
 let error='';
 if(checkbox){if(required&&!field.checked)error='This acknowledgment is required.'}
 else {
  const type=field.getAttribute('type')||'text',probe=document.createElement(field.matches('cds-textarea')?'textarea':'input');
  if(probe.tagName==='INPUT')probe.type=type;
  for(const attr of ['required','min','max','step','minlength','maxlength','pattern'])if(field.hasAttribute(attr))probe.setAttribute(attr,field.getAttribute(attr));
  probe.value=value;
  if(required&&!value.trim())error='This field is required.';
  else if(value&&type==='number'&&(!Number.isFinite(Number(value))||probe.value===''))error='Enter a valid number.';
  else if(!probe.checkValidity())error=probe.validationMessage;
  else if(value&&field.hasAttribute('minlength')&&value.length<Number(field.getAttribute('minlength')))error='Enter at least '+field.getAttribute('minlength')+' characters.';
  else if(field.hasAttribute('maxlength')&&value.length>Number(field.getAttribute('maxlength')))error='Use no more than '+field.getAttribute('maxlength')+' characters.';
 }
 field.invalid=!!error;field.invalidText=error;
 return !error;
}
function validateForm(form){const invalid=fields(form).filter(field=>!validateField(field));if(invalid.length){const first=invalid[0];Promise.resolve(first.updateComplete).then(()=>{first.shadowRoot?.querySelector('input,select,textarea')?.focus();first.scrollIntoView({block:'nearest'})});return false}return true}
window.NetKhojForms={data(form){const result=Object.fromEntries(new FormData(form));delete result.undefined;for(const field of fields(form)){const name=field.getAttribute('name');if(!name||field.disabled)continue;if(field.matches('cds-checkbox')){delete result[name];if(field.checked)result[name]='on'}else result[name]=String(field.value??'')}return result},validate:validateForm};
document.addEventListener('submit',e=>{if(fields(e.target).length&&!validateForm(e.target)){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('reset',e=>{for(const field of fields(e.target)){field.invalid=false;field.invalidText='';if(field.matches('cds-checkbox'))field.checked=field.hasAttribute('checked')&&field.defaultChecked===true;else field.value=field.getAttribute('data-reset-value')??(field.matches('cds-select')?field.querySelector('cds-select-item')?.getAttribute('value')??'':'')}},true);
document.addEventListener('click',e=>{const trigger=e.target.closest('cds-button[data-submit-form]');if(trigger&&!trigger.disabled){const form=trigger.closest('form');if(form&&validateForm(form))form.requestSubmit()}});
document.addEventListener('keydown',e=>{const field=e.target.closest?.('[data-secure-field]');if(e.key==='Enter'&&!e.isComposing&&field?.matches('cds-text-input,cds-number-input')){e.preventDefault();const form=field.closest('form');if(form&&validateForm(form))form.requestSubmit()}});
function mountOfficialIcon(host,descriptor){if(!host||host.querySelector('[slot=icon]'))return;const make=node=>{const el=document.createElementNS('http://www.w3.org/2000/svg',node.elem);for(const [key,value] of Object.entries(node.attrs||{}))el.setAttribute(key,String(value));for(const child of node.content||[])el.append(make(child));return el};const svg=make(descriptor);svg.setAttribute('slot','icon');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');host.append(svg)}
function initIcons(){mountOfficialIcon(document.getElementById('clear'),Close16)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initIcons,{once:true});else initIcons();

import '@carbon/web-components/es/components/toggle-tip/index.js';
import '@carbon/web-components/es/components/content-switcher/index.js';

// Keep locally approved logo artwork, but never let a failed image cover the text fallback.
function updateProviderLogo(img){if(!img.matches?.('.provider-mark img'))return;const mark=img.closest('.provider-mark');if(!mark)return;mark.classList.toggle('logo-ready',img.complete&&img.naturalWidth>0);}
document.addEventListener('load',e=>updateProviderLogo(e.target),true);
document.addEventListener('error',e=>updateProviderLogo(e.target),true);
function refreshProviderLogos(){for(const img of document.querySelectorAll('.provider-mark img'))updateProviderLogo(img)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refreshProviderLogos,{once:true});else refreshProviderLogos();
document.addEventListener('netkhoj-rendered',refreshProviderLogos);

// The Carbon table can have its own scroll container inside an already-labelled
// page region. Give the actual overflowing container keyboard access, not only
// its outer wrapper. Use the public inner-container part and preserve native scrolling.
const tableObservers=new WeakMap();
function enableTableScrolling(table){if(tableObservers.has(table))return;tableObservers.set(table,true);Promise.resolve(table.updateComplete).then(()=>{const inner=table.shadowRoot?.querySelector('[part="inner-container"]');if(!inner)return;const update=()=>{const overflowing=inner.scrollWidth>inner.clientWidth+1||inner.scrollHeight>inner.clientHeight+1;if(overflowing){inner.tabIndex=0;inner.setAttribute('role','region');inner.setAttribute('aria-label',table.closest('.scroll')?.getAttribute('aria-label')||'Scrollable data table')}else{inner.removeAttribute('tabindex');inner.removeAttribute('role');inner.removeAttribute('aria-label')}};const observer=new ResizeObserver(update);observer.observe(inner);const content=table.shadowRoot?.querySelector('[part="content"]');if(content)observer.observe(content);tableObservers.set(table,observer);update()})}
function refreshTableScrolling(){document.querySelectorAll('.scroll > cds-table').forEach(enableTableScrolling)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refreshTableScrolling,{once:true});else refreshTableScrolling();
document.addEventListener('netkhoj-rendered',refreshTableScrolling);
