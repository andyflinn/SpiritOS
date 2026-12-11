# The general tests

**Written Friday, December 11, 2026, 13:35 UTC on WSL Andy VSCode by publishData at `24ce71f24`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.2 s | 0.1 s | 0.2 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 1.2 s | 0.1 s | 0.3 s | 21 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.3 s | 0.1 s | 0.2 s | 18 | 0 | 0 |
| ✅ `spirit/element/test/search-child-browser.js` | 63 | 11 s | 0.1 s | 0.3 s | 234 | 0 | 0 |
| ❌ `spirit/element/test/search-child-general.js` | 24 | 3 s | 0.3 s | 1.1 s | 367 | ❌ 1 | 0.003 |
| ❌ `spirit/testicle/run/browser/script.js` | 266 | 22 s | 0.2 s | 2.3 s | 3924 | ❌ 6 | 0.002 |
| ❌ `spirit/testicle/run/node/script.js` | 66 | 29 s | 0.3 s | 2.8 s | 751 | ❌ 4 | 0.005 |
| ❌ `spirit/testicle/run/none/script.js` | 420 | 4.5 s | 0.1 s | 2.7 s | 32904 | ❌ 20 | 0.001 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
