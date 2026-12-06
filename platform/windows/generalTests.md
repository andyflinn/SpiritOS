# The general tests

**Written Sunday, December 6, 2026, 22:07 UTC by publishData at `ae53e15fb`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.5 s | 0.3 s | 0.4 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.5 s | 0.2 s | 0.3 s | 21 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.5 s | 0.2 s | 0.3 s | 18 | 0 | 0 |
| ❌ `spirit/element/test/search-child-browser.js` | 60 | 61 s | 0.2 s | 1.3 s | 231 | ❌ 2 | 0.009 |
| ❌ `spirit/element/test/search-child-general.js` | 37 | 5.6 s | 0.5 s | 2.8 s | 519 | ❌ 5 | 0.01 |
| ❌ `spirit/testicle/run/browser/script.js` | 246 | 23 s | 0.2 s | 2.6 s | 3663 | ❌ 9 | 0.002 |
| ❌ `spirit/testicle/run/node/script.js` | 1 | 190 s | 190 s | 190 s | 23 | ❌ 8 | 0.258 |
| ❌ `spirit/testicle/run/none/script.js` | 54 | 38 s | 0.1 s | 1.5 s | 295 | ❌ 81 | 0.215 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
