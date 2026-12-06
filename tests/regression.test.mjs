test("v1.9.4 preview is noindex and uses a preview-scoped service worker cache", () => {
  assert.match(preview194Html, /<meta name="robots" content="noindex, nofollow"/);
  assert.match(preview194Html, /<link rel="canonical" href="https:\/\/stoneaaronstone\.github\.io\/sg-frs-2023\/preview\/v1\.9\.4\//);
  assert.match(preview194Html, /navigator\.serviceWorker\.register\("\.\/sw\.js"\)/);
  assert.match(preview194Sw, /CACHE_NAME = "sg-frs-preview-v1\.9\.4-/);
  assert.ok(preview194Sw.includes('key.startsWith("sg-frs-preview-v1.9.4-") && key !== CACHE_NAME'), "preview activation only evicts older v1.9.4 preview caches");
  assert.ok(!preview194Sw.includes('key.startsWith("sg-frs-2023-")'), "preview activation must never evict production caches");

});
