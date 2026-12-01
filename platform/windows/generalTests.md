# The general tests

**Written Tuesday, December 1, 2026, 15:08 UTC by publishData at `a41700170`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.3 s | 0.1 s | 0.2 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.3 s | 0.1 s | 0.1 s | 21 | 0 | 0 |
| ❌ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.3 s | 0.1 s | 0.2 s | 14 | ❌ 6 | 0.3 |
| ❌ `spirit/element/test/search-child-browser.js` | 52 | 141 s | 0 s | 2.8 s | 179 | ❌ 9 | 0.048 |
| ❌ `spirit/element/test/search-child-general.js` | 41 | 5.6 s | 0.5 s | 2.7 s | 572 | ❌ 2 | 0.003 |
| ❌ `spirit/testicle/run/browser/script.js` | 169 | 27 s | 0.1 s | 1.9 s | 2258 | ❌ 27 | 0.012 |
| ✅ `spirit/testicle/run/node/script.js` | 96 | 5.8 s | 0.2 s | 0.6 s | 544 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 163 | 13 s | 0.7 s | 2.9 s | 8895 | ❌ 82 | 0.009 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
