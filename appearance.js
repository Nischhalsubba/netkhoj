'use strict';
(function(){
 // Public pages only; no authentication or private storage access.
 const p=location.pathname;
 if(!['/','/index.html','/coverage.html','/planner.html','/connection.html','/research.html'].includes(p)&&!p.startsWith('/providers/')&&!p.startsWith('/districts/')&&!p.startsWith('/insights/'))return;
 const key='netkhoj.public-theme.v1';let dark=false;
 try{dark=localStorage.getItem(key)==='dark'}catch{}
 document.documentElement.dataset.netkhojTheme=dark?'dark':'light';
 function init(){
  const footer=document.querySelector('footer');if(!footer)return;
  const button=document.createElement('cds-button');button.id='publicThemeToggle';button.setAttribute('kind','tertiary');button.setAttribute('size','md');
  const sync=()=>{button.textContent=dark?'Switch to light theme':'Switch to dark theme';button.setAttribute('aria-pressed',String(dark));};
  button.addEventListener('click',()=>{dark=!dark;document.documentElement.dataset.netkhojTheme=dark?'dark':'light';try{localStorage.setItem(key,dark?'dark':'light')}catch{}sync()});sync();footer.append(button);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
