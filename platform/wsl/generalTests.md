# The general tests

**Written Friday, December 4, 2026, 15:05 UTC by publishData at `7c2a2b5f0`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.2 s | 0.1 s | 0.2 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.2 s | 0.1 s | 0.1 s | 21 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.3 s | 0.1 s | 0.2 s | 18 | 0 | 0 |
| ✅ `spirit/element/test/search-child-browser.js` | 52 | 0.3 s | 0.1 s | 0.1 s | 194 | 0 | 0 |
| ❌ `spirit/element/test/search-child-general.js` | 18 | 3 s | 0.3 s | 0.9 s | 243 | ❌ 15 | 0.058 |
| ❌ `spirit/testicle/run/browser/script.js` | 224 | 15 s | 0.1 s | 2.1 s | 3411 | ❌ 34 | 0.01 |
| ❌ `spirit/testicle/run/node/script.js` | 1 | 104 s | 104 s | 104 s | 29 | ❌ 2 | 0.065 |
| ❌ `spirit/testicle/run/none/script.js` | 37 | 5.5 s | 0.1 s | 1.3 s | 182 | ❌ 44 | 0.195 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
