const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {slug}=require('../discovery.js');
const https=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}};
function approvedLogos(root,register,providers,today=new Date().toISOString().slice(0,10)){
 const out={},names=new Set(providers.map(p=>p.name)),rows=register.providers||[];
 for(const r of rows){
  if(!names.has(r.provider)||rows.filter(x=>x.provider===r.provider).length!==1||r.identificationAuthorization==='withheld-explicit-restriction'||r.identificationAuthorization==='withdrawn')continue;
  const cleared=r.permissionStatus==='approved'&&r.publicMark==='official-logo'&&Array.isArray(r.permittedUses)&&r.permittedUses.includes('public-web-identification')&&https(r.assetUrl)&&https(r.evidenceUrl);
  const reference=r.permissionStatus==='not-established'&&r.publicMark==='reference-logo'&&r.identificationAuthorization==='owner-authorized'&&r.assetOrigin==='existing design reference artwork'&&r.authorizationDate==='2026-12-08'&&Array.isArray(r.identificationUses)&&r.identificationUses.includes('public-web-identification');
  if(!cleared&&!reference)continue;
  if(r.validUntil!==null&&(!/^\d{4}-\d{2}-\d{2}$/.test(r.validUntil)||r.validUntil<today))continue;
  const rel=r.localAsset,key=slug(r.provider);
  if(!key||!['png','webp','jpg'].some(ext=>rel==='assets/logos/'+key+'.'+ext)||!(/^[a-f0-9]{64}$/.test(r.assetSha256)))continue;
  try{
   const file=path.join(root,rel),stat=fs.lstatSync(file);
   if(!stat.isFile()||stat.size>512000||fs.realpathSync(file)!==path.join(fs.realpathSync(root),rel))continue;
   const bytes=fs.readFileSync(file);
   const raster=rel.endsWith('.png')?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):rel.endsWith('.jpg')?bytes.length>4&&bytes[0]===255&&bytes[1]===216&&bytes[bytes.length-2]===255&&bytes[bytes.length-1]===217:bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP';
   if(!raster||crypto.createHash('sha256').update(bytes).digest('hex')!==r.assetSha256)continue;
   Object.defineProperty(out,r.provider,{value:'/'+rel,enumerable:true});
  }catch{}
 }
 return out;
}
module.exports={approvedLogos};
