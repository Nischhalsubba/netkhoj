// Verify the signed Access application token, not an untrusted identity header.
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const parse=s=>JSON.parse(new TextDecoder().decode(decode(s)));
export async function authenticate(request,env,fetchKeys=fetch,now=Date.now()){
 try{
  const issuer=String(env.ACCESS_TEAM_DOMAIN||'').replace(/\/$/,'');
  if(!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!env.ACCESS_AUD||!env.ADMIN_SUBJECTS)return null;
  const token=request.headers.get('cf-access-jwt-assertion');
  if(!token||token.length>16384)return null;
  const parts=token.split('.');if(parts.length!==3||parts.some(p=>!/^[A-Za-z0-9_-]+$/.test(p)))return null;
  const h=parse(parts[0]),p=parse(parts[1]),seconds=Math.floor(now/1000);
  if(h.alg!=='RS256'||typeof h.kid!=='string'||p.iss!==issuer||!Array.isArray(p.aud)||!p.aud.includes(env.ACCESS_AUD)||!Number.isFinite(p.exp)||p.exp<=seconds||(p.nbf!=null&&(!Number.isFinite(p.nbf)||p.nbf>seconds))||typeof p.sub!=='string'||!p.sub||!String(env.ADMIN_SUBJECTS).split(',').map(s=>s.trim()).includes(p.sub))return null;
  const response=await fetchKeys(issuer+'/cdn-cgi/access/certs',{redirect:'error'});
  if(!response.ok)return null;
  const jwks=await response.json();const jwk=jwks.keys?.find(k=>k.kid===h.kid&&k.kty==='RSA');
  if(!jwk)return null;
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))return null;
  return {sub:p.sub};
 }catch{return null}
}
