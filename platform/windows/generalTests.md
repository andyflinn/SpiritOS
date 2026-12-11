# The general tests

**Written Friday, December 11, 2026, 04:25 UTC on claude-windows by publishData at `f5f43de5a`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.5 s | 0.1 s | 0.3 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.4 s | 0.1 s | 0.2 s | 21 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.5 s | 0.2 s | 0.3 s | 18 | 0 | 0 |
| ✅ `spirit/element/test/search-child-browser.js` | 63 | 21 s | 0.1 s | 0.5 s | 253 | 0 | 0 |
| ✅ `spirit/element/test/search-child-general.js` | 3 | 3.6 s | 0.7 s | 1.7 s | 44 | 0 | 0 |
| ❌ `spirit/testicle/run/browser/script.js` | 16 | 38 s | 1.2 s | 12 s | 90 | ❌ 28 | 0.237 |
| ❌ `spirit/testicle/run/node/script.js` | 300 | 134 s | 0.6 s | 1.5 s | 2716 | ❌ 7 | 0.003 |
| ❌ `spirit/testicle/run/none/script.js` | 415 | 7.6 s | 0.1 s | 0.8 s | 32122 | ❌ 9 | 0 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
