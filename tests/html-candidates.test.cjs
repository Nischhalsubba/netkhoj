const test=require('node:test');const assert=require('node:assert/strict');
test('static HTML source extraction is review-only and excludes scripts',async()=>{
 const {extractHtmlCandidates}=await import('../scripts/html-candidates.mjs');
 const html='<main><h2>Plans that suit your needs</h2><script>Rs. 1</script></main>';
 const x=extractHtmlCandidates({url:'https://worldlink.com.np/internet-plans/residential-broadband',html,observedAt:'2026-12-09T00:00:00Z'});
 assert.equal(x.candidates.length,0);
});
test('unknown and oversized HTML fail closed',async()=>{
 const {extractHtmlCandidates}=await import('../scripts/html-candidates.mjs');
 const x=extractHtmlCandidates({url:'https://example.com/',html:'x'.repeat(1048577),observedAt:'2026-12-09T00:00:00Z'});
 assert.equal(x.status,'invalid-input');assert.deepEqual(x.candidates,[]);
});
