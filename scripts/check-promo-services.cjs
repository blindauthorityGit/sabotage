const fs=require('fs'),ts=require(process.cwd()+'/node_modules/typescript'),vm=require('node:vm'),assert=require('node:assert/strict');
function load(path, imports={}, env={}) { const exports={}; vm.runInNewContext(ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:n=>n==='server-only'?{}:imports[n]??require(n),process:{env},Buffer,Date,JSON,Number,Response,Request,URL,AbortSignal,console,fetch:imports.fetch??fetch});return exports; }
const cat=load('lib/promo-catalogue.ts');
const file={id:'flood-wav',label:'THE FLOOD',filename:'flood.wav',blobPath:'promo/flood/master.wav',contentType:'audio/wav',sizeBytes:1234,sampleRate:48000,bitDepth:24,duration:'3:46'};
const pack={id:'flood',title:'THE FLOOD',releaseDate:'2026-10-29',credits:'SABOTAGE QCQC?',files:[file]};
assert.equal(cat.parsePromoCatalogue(JSON.stringify([pack])).length,1);
for(const bad of [{...file,blobPath:'promo/../secret.wav'},{...file,blobPath:'https://public.example/test.wav'},{...file,filename:'bad\r\nheader.wav'},{...file,sampleRate:undefined},{...file,sizeBytes:-1}]) assert.equal(cat.parsePromoCatalogue(JSON.stringify([{...pack,files:[bad]}])).length,0);
assert.equal(cat.parsePromoCatalogue(JSON.stringify([{...pack,files:[file,file]}])).length,0);
assert.equal(cat.parsePromoCatalogue('invalid').length,0);
let authorized=false,reads=0;
const route=load('app/promo/download/[id]/route.ts',{'../../../../lib/promo-auth':{promoAuthorized:async()=>authorized},'../../../../lib/promo-catalogue':{getPromoPackages:()=>[pack]},'@vercel/blob':{get:async()=>{reads++;return {statusCode:200,stream:new ReadableStream({start(c){c.enqueue(new TextEncoder().encode('test'));c.close()}}),blob:{size:4}}}}});
(async()=>{
 let r=await route.GET(new Request('https://example.com/promo/download/flood-wav'),{params:Promise.resolve({id:'flood-wav'})});assert.equal(r.status,401);assert.equal(reads,0);
 authorized=true;r=await route.GET(new Request('https://example.com/promo/download/other'),{params:Promise.resolve({id:'other'})});assert.equal(r.status,404);assert.equal(reads,0);
 r=await route.GET(new Request('https://example.com/promo/download/flood-wav'),{params:Promise.resolve({id:'flood-wav'})});assert.equal(r.status,200);assert.equal(await r.text(),'test');assert.equal(r.headers.get('cache-control'),'private, no-store');assert(r.headers.get('content-disposition').startsWith('attachment;'));assert.equal(reads,1);
 let mailCalls=0;
 const newsletter=load('app/api/newsletter/route.ts',{'../../../lib/newsletter':{newsletterConfigured:()=>true},'../../../lib/language':{readLanguage:()=> 'de'},fetch:async(url,options)=>{mailCalls++;const body=JSON.parse(options.body);assert.deepEqual(body.includeListIds,[7]);assert.equal(body.templateId,9);assert.equal(body.contactPixelTrackingConsent,false);assert.equal(url,'https://api.brevo.com/v3/contacts/doubleOptinConfirmation');return new Response('{}',{status:201})}},{BREVO_API_KEY:'test-only-key',BREVO_LIST_ID:'7',BREVO_DOI_TEMPLATE_ID:'9'});
 const req=(data,origin='https://example.com')=>new Request('https://example.com/api/newsletter',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)});
 assert.equal((await newsletter.POST(req({email:'test@example.com',consent:false}))).status,400);
 assert.equal((await newsletter.POST(req({email:'test@example.com',consent:true},'https://other.example'))).status,403);
 assert.equal((await newsletter.POST(req({email:'test@example.com',consent:true,website:'bot'}))).status,200);assert.equal(mailCalls,0);
 assert.equal((await newsletter.POST(req({email:'test@example.com',consent:true}))).status,200);assert.equal(mailCalls,1);
 console.log('Passed: promo catalogue validation; unauthorized and unknown downloads; authenticated streamed attachment; newsletter consent, origin and honeypot; double-opt-in payload (mocked, no email sent).');
})().catch(error=>{console.error(error);process.exitCode=1});
