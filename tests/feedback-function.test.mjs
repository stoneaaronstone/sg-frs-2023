import test from "node:test";import assert from "node:assert/strict";import{readFileSync}from"node:fs";import path from"node:path";import{fileURLToPath}from"node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");const src=readFileSync(path.join(root,"functions/api/feedback.js"),"utf8");const{onRequest,onRequestOptions,onRequestPost}=await import("data:text/javascript;base64,"+Buffer.from(src).toString("base64"));const valid={category:"bug",title:" Example bug ",details:" Details "};
const rateLimiter = (status = 204) => ({
  idFromName(key) { assert.match(key, /^[a-f0-9]{64}$/); return key; },
  get() {
    return {
      fetch: async url => {
        assert.equal(url, "https://feedback-rate-limit.internal/check");
        return new Response(null, {
          status,
          headers: status === 429 ? { "Retry-After": "300" } : {}
        });
      }
    };
  }
});
test("CORS preflight reflects allowed origin and varies by Origin",async()=>{const r=await onRequestOptions({request:new Request("https://x.test",{method:"OPTIONS",headers:{Origin:"https://stoneaaronstone.github.io"}})});assert.equal(r.status,204);assert.equal(r.headers.get("Access-Control-Allow-Origin"),"https://stoneaaronstone.github.io");assert.equal(r.headers.get("Vary"),"Origin")});
test("validation rejects invalid category, empty title and oversized details",async()=>{const r=await onRequestPost({request:new Request("https://x.test",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({category:"bad",title:" ",details:"x".repeat(4001)})}),env:{}});assert.equal(r.status,400);const d=await r.json();assert.ok(d.fields.category&&d.fields.title&&d.fields.details)});
test("honeypot silently succeeds without creating issue",async()=>{const r=await onRequestPost({request:new Request("https://x.test",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...valid,website:"spam"})}),env:{}});assert.equal(r.status,200);assert.deepEqual(await r.json(),{ok:true})});
test("missing token returns 503",async()=>{const r=await onRequestPost({request:new Request("https://x.test",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(valid)}),env:{}});assert.equal(r.status,503)});
test("mock GitHub issue creation returns 201 with URL",async()=>{const old=globalThis.fetch;let captured;globalThis.fetch=async(url,options)=>{captured={url,options};return new Response(JSON.stringify({number:42,html_url:"https://github.com/stoneaaronstone/sg-frs-2023/issues/42"}),{status:201})};try{const r=await onRequestPost({request:new Request("https://x.test",{method:"POST",headers:{"Content-Type":"application/json",Origin:"https://sg-frs-2023.pages.dev","CF-Connecting-IP":"203.0.113.10"},body:JSON.stringify(valid)}),env:{GITHUB_ISSUE_TOKEN:"secret",FEEDBACK_RATE_LIMITER:rateLimiter()}});assert.equal(r.status,201);assert.equal((await r.json()).issueNumber,42);assert.equal(captured.options.headers["User-Agent"],"sg-frs-2023-feedback");assert.equal(captured.options.headers.Authorization,"Bearer secret");assert.match(JSON.parse(captured.options.body).body,/no-login feedback form/)}finally{globalThis.fetch=old}});
test("disallowed origin and unsupported method rejected",async()=>{const r=await onRequestPost({request:new Request("https://x.test",{method:"POST",headers:{"Content-Type":"application/json",Origin:"https://evil.test"},body:JSON.stringify(valid)}),env:{GITHUB_ISSUE_TOKEN:"x"}});assert.equal(r.status,403);assert.equal((await onRequest({request:new Request("https://x.test"),env:{}})).status,405)});
test("feedback endpoint rejects non-JSON content types",async()=>{
  const r=await onRequestPost({request:new Request("https://x.test",{method:"POST",headers:{Origin:"https://sg-frs-2023.pages.dev"},body:JSON.stringify(valid)}),env:{GITHUB_ISSUE_TOKEN:"secret"}});
  assert.equal(r.status,415);
  assert.match((await r.json()).error,/application\/json/);
});
test("feedback endpoint enforces a streaming 32 KB request-body limit",async()=>{
  const oversized=JSON.stringify({...valid,details:"x".repeat(33*1024)});
  const r=await onRequestPost({request:new Request("https://x.test",{method:"POST",headers:{"Content-Type":"application/json",Origin:"https://sg-frs-2023.pages.dev"},body:oversized}),env:{GITHUB_ISSUE_TOKEN:"secret"}});
  assert.equal(r.status,413);
  assert.match((await r.json()).error,/32 KB limit/);
});


test("valid feedback is rejected when the rate-limit binding is missing",async()=>{
  const r=await onRequestPost({request:new Request("https://x.test",{method:"POST",headers:{"Content-Type":"application/json","CF-Connecting-IP":"203.0.113.10"},body:JSON.stringify(valid)}),env:{GITHUB_ISSUE_TOKEN:"secret"}});
  assert.equal(r.status,503);
  assert.match((await r.json()).error,/temporarily unavailable/);
});

test("valid feedback is rejected when Cloudflare client IP is unavailable",async()=>{
  const r=await onRequestPost({request:new Request("https://x.test",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(valid)}),env:{GITHUB_ISSUE_TOKEN:"secret",FEEDBACK_RATE_LIMITER:rateLimiter()}});
  assert.equal(r.status,503);
});

test("rate-limited feedback returns 429 and Retry-After without calling GitHub",async()=>{
  const old=globalThis.fetch;let githubCalled=false;globalThis.fetch=async()=>{githubCalled=true;throw new Error("must not call GitHub")};
  try {
    const r=await onRequestPost({request:new Request("https://x.test",{method:"POST",headers:{"Content-Type":"application/json","CF-Connecting-IP":"203.0.113.10"},body:JSON.stringify(valid)}),env:{GITHUB_ISSUE_TOKEN:"secret",FEEDBACK_RATE_LIMITER:rateLimiter(429)}});
    assert.equal(r.status,429);
    assert.equal(r.headers.get("Retry-After"),"300");
    assert.equal(githubCalled,false);
  } finally { globalThis.fetch=old; }
});
