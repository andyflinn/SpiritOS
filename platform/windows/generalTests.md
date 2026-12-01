# The general tests

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.3 s | 0.1 s | 0.2 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.3 s | 0.1 s | 0.1 s | 21 | 0 | 0 |
| ❌ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.3 s | 0.1 s | 0.2 s | 12 | ❌ 6 | 0.333 |
| ❌ `spirit/element/test/search-child-browser.js` | 52 | 141 s | 0 s | 2.8 s | 179 | ❌ 9 | 0.048 |
| ❌ `spirit/element/test/search-child-general.js` | 41 | 5.6 s | 0.5 s | 2.7 s | 572 | ❌ 2 | 0.003 |
| ❌ `spirit/testicle/run/browser/script.js` | 170 | 27 s | 0.1 s | 1.9 s | 2255 | ❌ 51 | 0.022 |
| ✅ `spirit/testicle/run/node/script.js` | 96 | 5.8 s | 0.2 s | 0.6 s | 544 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 163 | 13 s | 0.3 s | 2.8 s | 8893 | ❌ 82 | 0.009 |
