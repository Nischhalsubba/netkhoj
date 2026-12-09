import { neon } from '@neondatabase/serverless';
import { handleCatalog, notFound } from './catalog.mjs';
import { authenticate, authenticateCustomer } from './auth.mjs';
import { handleAdmin } from './admin.mjs';
import { handleConnection } from './connection.mjs';
import { handleCommunity } from './community.mjs';
import { handleAccount,handlePublicReviews,handleModeration } from './account.mjs';
function restrictedQuery(url,role){
 if(!url)return null;
 try{const p=new URL(url);if(p.username!==role||!['postgres:','postgresql:'].includes(p.protocol)||!p.hostname.endsWith('.neon.tech')||!['require','verify-full','verify-ca'].includes(p.searchParams.get('sslmode')))return null;const sql=neon(url);return (statement,params)=>sql.query(statement,params)}catch{return null}
}
async function routeRequest(request,env){
 const path=new URL(request.url).pathname;
 const communityEnabled=env.NETKHOJ_COMMUNITY_ENABLED==='true';
 if(path==='/api/community/summary')return handleCommunity(request,{enabled:communityEnabled,query:restrictedQuery(env.NETKHOJ_READ_DATABASE_URL,'netkhoj_app')});
 if(path==='/api/account/community-report')return handleCommunity(request,{enabled:communityEnabled,identity:communityEnabled?await authenticateCustomer(request,env):null,query:restrictedQuery(env.NETKHOJ_ACCOUNT_DATABASE_URL,'netkhoj_account_app')});
 if(path.startsWith('/api/connection/'))return handleConnection(request,env);
 if(path.startsWith('/api/account/'))return handleAccount(request,await authenticateCustomer(request,env),restrictedQuery(env.NETKHOJ_ACCOUNT_DATABASE_URL,'netkhoj_account_app'));
 if(path==='/api/reviews')return handlePublicReviews(request,restrictedQuery(env.NETKHOJ_READ_DATABASE_URL,'netkhoj_app'));
 if(path==='/api/catalog')return handleCatalog(request,restrictedQuery(env.NETKHOJ_READ_DATABASE_URL,'netkhoj_app'));
 if(path.startsWith('/api/admin/')||['/admin','/admin/','/admin.html','/admin.js','/admin.css'].includes(path)){
  const identity=await authenticate(request,env);
  if(['/api/admin/community-reports','/api/admin/community-decision'].includes(path))return handleCommunity(request,{enabled:communityEnabled,identity,query:restrictedQuery(env.NETKHOJ_ADMIN_DATABASE_URL,'netkhoj_admin_app')});
  if(['/api/admin/customer-reviews','/api/admin/customer-review-decision'].includes(path))return handleModeration(request,identity,restrictedQuery(env.NETKHOJ_ADMIN_DATABASE_URL,'netkhoj_admin_app'));
  if(path.startsWith('/api/admin/'))return handleAdmin(request,identity,restrictedQuery(env.NETKHOJ_ADMIN_DATABASE_URL,'netkhoj_admin_app'));
  if(!identity)return new Response('Access denied',{status:403,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  const response=await env.ASSETS.fetch(new Request(new URL(['/admin.js','/admin.css'].includes(path)?path:'/admin.html',request.url),request));const headers=new Headers(response.headers);headers.set('Cache-Control','no-store');return new Response(response.body,{status:response.status,headers});
 }
 if(path.startsWith('/api/'))return notFound();
 return env.ASSETS.fetch(request);
}
export default {async fetch(request,env){const response=await routeRequest(request,env);const pathname=new URL(request.url).pathname;if(!pathname.startsWith('/api/')&&!['/admin','/admin/','/admin.html','/admin.js','/admin.css'].includes(pathname))return response;const headers=new Headers(response.headers);headers.set('X-Robots-Tag','noindex, nofollow');return new Response(response.body,{status:response.status,statusText:response.statusText,headers})}};
