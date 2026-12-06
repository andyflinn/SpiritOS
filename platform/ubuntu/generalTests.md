# The general tests

**Written Sunday, December 6, 2026, 22:06 UTC by publishData at `ae53e15fb`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.3 s | 0.2 s | 0.2 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.2 s | 0.1 s | 0.2 s | 21 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.2 s | 0.1 s | 0.2 s | 18 | 0 | 0 |
| ✅ `spirit/element/test/search-child-browser.js` | 60 | 0.4 s | 0.1 s | 0.1 s | 220 | 0 | 0 |
| ❌ `spirit/element/test/search-child-general.js` | 3 | 0.4 s | 0.3 s | 0.3 s | 43 | ❌ 3 | 0.065 |
| ❌ `spirit/testicle/run/browser/script.js` | 248 | 15 s | 0.1 s | 2 s | 3732 | ❌ 8 | 0.002 |
| ❌ `spirit/testicle/run/node/script.js` | 1 | 159 s | 159 s | 159 s | 22 | ❌ 9 | 0.29 |
| ❌ `spirit/testicle/run/none/script.js` | 64 | 10 s | 0.1 s | 0.8 s | 173 | ❌ 103 | 0.373 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
