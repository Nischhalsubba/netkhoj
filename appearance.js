'use strict';
(function(){
 const p=location.pathname,allowed=['/','/index.html','/coverage.html','/planner.html','/connection.html','/research.html','/reviews.html','/account.html','/admin','/admin/','/admin.html','/community.html','/evidence-review.html'];
 if(!allowed.includes(p)&&!p.startsWith('/providers/')&&!p.startsWith('/districts/')&&!p.startsWith('/insights/'))return;
 const key='netkhoj.public-theme.v1',languageKey='netkhoj.nav-language.v1';let dark=false,ne=false;
 try{dark=localStorage.getItem(key)==='dark';ne=localStorage.getItem(languageKey)==='ne'}catch{}
 document.documentElement.dataset.netkhojTheme=dark?'dark':'light';
 const words={'Plans':'योजना','ISP directory':'इन्टरनेट सेवा प्रदायक सूची','Coverage':'सेवा क्षेत्र','District directory':'जिल्ला सूची','ISP insights':'सेवा प्रदायक तथ्याङ्क','Plan finder and favorites':'योजना खोजी र मनपर्ने','Offline catalog':'अफलाइन सूची','Community reports':'सामुदायिक रिपोर्ट','Evidence review':'प्रमाण समीक्षा','Shortlist':'छोटो सूची','Compare plans':'योजना तुलना','Saved comparisons':'सुरक्षित तुलना','Cost calculator':'लागत गणना','Connection fees':'जडान शुल्क','Connection test':'जडान परीक्षण','Account':'खाता','Reviews':'समीक्षा','Administration':'प्रशासन','All ISPs':'सबै सेवा प्रदायक','Providers':'सेवा प्रदायक','Minimum speed':'न्यूनतम गति','Monthly budget (NPR)':'मासिक बजेट (रु.)','Sort by':'क्रमबद्ध गर्नुहोस्','Customer type':'ग्राहक प्रकार','Price basis':'मूल्यको आधार','Data source':'तथ्याङ्क स्रोत','Show':'देखाउनुहोस्','Highlight by':'विशेष रूपमा देखाउने आधार','Evidence fields':'प्रमाणका विवरण','Search ISPs':'सेवा प्रदायक खोज्नुहोस्','Search by ISP or package':'सेवा प्रदायक वा योजना खोज्नुहोस्','District':'जिल्ला','All Nepal':'सबै नेपाल','Group by':'समूह बनाउने आधार','Duration (months)':'अवधि (महिना)','Filter plans':'योजना छान्नुहोस्','Budget basis':'बजेटको आधार','Years':'वर्ष','ISP':'इन्टरनेट सेवा प्रदायक','Report type':'रिपोर्ट प्रकार','Choose ISP':'सेवा प्रदायक छान्नुहोस्'};
 Object.assign(words,{'Internet, compared.':'इन्टरनेट योजनाको तुलना','Find a plan':'योजना खोज्नुहोस्','Compare internet plans':'इन्टरनेट योजना तुलना गर्नुहोस्','One per ISP':'प्रति सेवा प्रदायक एक योजना','All packages':'सबै योजना','Compare selected':'छानिएका योजना तुलना गर्नुहोस्','Reset filters':'फिल्टर रिसेट गर्नुहोस्','No matching plans':'मिल्ने योजना भेटिएन','Speed':'गति','Duration':'अवधि','Term payment':'अवधिको भुक्तानी','Budget / month (NPR)':'मासिक बजेट (रु.)','Term budget (NPR)':'अवधिको बजेट (रु.)'});
 const originals=new WeakMap(),attrs=['label-text','title-text','input-label','placeholder','label'];
 function bilingual(){for(const el of document.querySelectorAll('cds-header-nav-item,cds-side-nav-link,cds-select,cds-search,cds-combo-box,cds-number-input,cds-multi-select,[data-i18n]')){
  let original=originals.get(el);if(!original){original={};for(const a of attrs){const v=el.getAttribute(a);if(Object.hasOwn(words,v||''))original[a]=v}if(el.matches('cds-header-nav-item,cds-side-nav-link,[data-i18n]')){const v=el.getAttribute('data-i18n')||el.textContent.trim();if(Object.hasOwn(words,v))original.text=v}originals.set(el,original)}
  for(const [a,v] of Object.entries(original)){const next=ne?v+' / '+words[v]:v;if(a==='text'){if(el.textContent!==next)el.textContent=next}else if(el.getAttribute(a)!==next)el.setAttribute(a,next)}
 }}
 function init(){const footer=document.querySelector('footer')||document.querySelector('main');if(!footer)return;
  const wrap=document.createElement('div');wrap.className='appearance-preferences';
  const theme=document.createElement('cds-button'),lang=document.createElement('cds-button');for(const b of [theme,lang]){b.setAttribute('kind','tertiary');b.setAttribute('size','md')}
  theme.id='publicThemeToggle';lang.id='navigationLanguageToggle';
  const sync=()=>{theme.textContent=dark?'Switch to light theme':'Switch to dark theme';theme.setAttribute('aria-pressed',String(dark));lang.textContent=ne?'English navigation':'English / नेपाली navigation';lang.setAttribute('aria-pressed',String(ne));bilingual()};
  theme.addEventListener('click',()=>{dark=!dark;document.documentElement.dataset.netkhojTheme=dark?'dark':'light';try{localStorage.setItem(key,dark?'dark':'light')}catch{}sync()});lang.addEventListener('click',()=>{ne=!ne;try{localStorage.setItem(languageKey,ne?'ne':'en')}catch{}sync()});wrap.append(theme,lang);footer.append(wrap);document.addEventListener('netkhoj-rendered',bilingual);sync();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
