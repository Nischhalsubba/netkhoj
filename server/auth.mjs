import {createRemoteJWKSet,jwtVerify} from 'jose';
const keysets=new Map();
export async function authenticate(request,env,keyset){
 const issuer=env.NETKHOJ_ACCESS_ISSUER,audience=env.NETKHOJ_ACCESS_AUD;
 const allowed=(env.NETKHOJ_ADMIN_EMAILS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
 if(typeof issuer!=='string'||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!audience||!allowed.length)return null;
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token||token.length>16000)return null;
 try{
  if(!keyset){if(!keysets.has(issuer)){if(keysets.size>=8)keysets.clear();keysets.set(issuer,createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'),{timeoutDuration:5000}));}keyset=keysets.get(issuer)}
  const {payload}=await jwtVerify(token,keyset,{issuer,audience,algorithms:['RS256'],requiredClaims:['exp','iat','sub','email'],clockTolerance:5});
  if(env.NETKHOJ_CUSTOMER_ACCESS_AUD&&[payload.aud].flat().includes(env.NETKHOJ_CUSTOMER_ACCESS_AUD))return null;
  if(typeof payload.email!=='string'||!allowed.includes(payload.email.toLowerCase())||typeof payload.sub!=='string'||!payload.sub||payload.sub.length>200)return null;
  return {subject:payload.sub,email:payload.email};
 }catch{return null}
}

export async function authenticateCustomer(request,env,keyset){
 const issuer=env.NETKHOJ_ACCESS_ISSUER,audience=env.NETKHOJ_CUSTOMER_ACCESS_AUD;
 if(typeof issuer!=='string'||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||typeof audience!=='string'||!audience||audience===env.NETKHOJ_ACCESS_AUD)return null;
 const token=request.headers.get('Cf-Access-Jwt-Assertion');if(!token||token.length>16000)return null;
 try{
  if(!keyset){if(!keysets.has(issuer)){if(keysets.size>=8)keysets.clear();keysets.set(issuer,createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'),{timeoutDuration:5000}));}keyset=keysets.get(issuer)}
  const {payload}=await jwtVerify(token,keyset,{issuer,audience,algorithms:['RS256'],requiredClaims:['exp','iat','sub'],clockTolerance:5});
  if(env.NETKHOJ_ACCESS_AUD&&[payload.aud].flat().includes(env.NETKHOJ_ACCESS_AUD))return null;
  if(typeof payload.sub!=='string'||!payload.sub||payload.sub.length>200)return null;
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(issuer+'\n'+payload.sub));return {subject:Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')};
 }catch{return null}
}
