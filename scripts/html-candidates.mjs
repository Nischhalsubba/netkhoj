import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {extractCandidates} from './extract-candidates.mjs';
const script=fileURLToPath(new URL('./html-text.py',import.meta.url));
export function extractHtmlCandidates({url,html,observedAt}){
 const empty=status=>({status,candidates:[]});
 if(typeof html!=='string'||!html.trim()||Buffer.byteLength(html)>1048576)return empty('invalid-input');
 const result=spawnSync(process.platform==='win32'?'python':'python3',['-I',script],{input:html,encoding:'utf8',timeout:5000,maxBuffer:1048576,windowsHide:true});
 if(result.error||result.status!==0)return empty('html-parser-unavailable-or-unrecognized');
 // CSS visibility and dynamically rendered plans cannot be established by static parsing.
 const extracted=extractCandidates({url,text:result.stdout,observedAt});
 return {...extracted,candidates:extracted.candidates.map(c=>({...c,evidenceKind:'static-html-text',visibilityVerified:false,requiresManualReview:true}))};
}
