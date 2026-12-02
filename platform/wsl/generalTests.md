# The general tests

**Written Wednesday, December 2, 2026, 23:15 UTC by publishData at `7d0d17986`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.2 s | 0.1 s | 0.1 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.2 s | 0.1 s | 0.1 s | 21 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.6 s | 0.1 s | 0.3 s | 18 | 0 | 0 |
| ❌ `spirit/element/test/search-child-browser.js` | 52 | 0.6 s | 0.1 s | 0.1 s | 187 | ❌ 12 | 0.06 |
| ❌ `spirit/element/test/search-child-general.js` | 22 | 3 s | 0.3 s | 0.9 s | 301 | ❌ 13 | 0.041 |
| ❌ `spirit/testicle/run/browser/script.js` | 171 | 13 s | 0.1 s | 1.7 s | 2591 | ❌ 24 | 0.009 |
| ❌ `spirit/testicle/run/node/script.js` | 1 | 80 s | 80 s | 80 s | 19 | ❌ 5 | 0.208 |
| ❌ `spirit/testicle/run/none/script.js` | 7 | 4.2 s | 0.9 s | 2.5 s | 345 | ❌ 15 | 0.042 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
