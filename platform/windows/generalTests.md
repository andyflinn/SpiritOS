# The general tests

**Written Friday, December 4, 2026, 15:06 UTC by publishData at `7c2a2b5f0`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.5 s | 0.3 s | 0.4 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.5 s | 0.2 s | 0.4 s | 21 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.6 s | 0.2 s | 0.4 s | 18 | 0 | 0 |
| ❌ `spirit/element/test/search-child-browser.js` | 52 | 61 s | 0.2 s | 1.4 s | 199 | ❌ 2 | 0.01 |
| ❌ `spirit/element/test/search-child-general.js` | 36 | 5.6 s | 0.5 s | 2.7 s | 502 | ❌ 2 | 0.004 |
| ❌ `spirit/testicle/run/browser/script.js` | 223 | 20 s | 0.1 s | 2.4 s | 3353 | ❌ 21 | 0.006 |
| ❌ `spirit/testicle/run/node/script.js` | 1 | 162 s | 162 s | 162 s | 29 | ❌ 2 | 0.065 |
| ❌ `spirit/testicle/run/none/script.js` | 37 | 19 s | 0.1 s | 1.8 s | 182 | ❌ 44 | 0.195 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
