# The general tests

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.2 s | 0.1 s | 0.1 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.2 s | 0.1 s | 0.1 s | 21 | 0 | 0 |
| ❌ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.2 s | 0.1 s | 0.1 s | 12 | ❌ 6 | 0.333 |
| ❌ `spirit/element/test/search-child-browser.js` | 52 | 109 s | 0 s | 2.2 s | 180 | ❌ 13 | 0.067 |
| ❌ `spirit/element/test/search-child-general.js` | 19 | 3 s | 0.3 s | 1 s | 260 | ❌ 6 | 0.023 |
| ❌ `spirit/testicle/run/browser/script.js` | 169 | 7.8 s | 0.1 s | 1.5 s | 2295 | ❌ 24 | 0.01 |
| ✅ `spirit/testicle/run/node/script.js` | 98 | 2.3 s | 0.1 s | 0.4 s | 576 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 165 | 3.7 s | 0.1 s | 0.6 s | 9011 | ❌ 8 | 0.001 |
