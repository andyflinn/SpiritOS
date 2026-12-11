# The general tests

**Written Friday, December 11, 2026, 05:08 UTC on Andy Flinn, the Monster by publishData at `528b1c4ac`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/app/testicle/test/script-sibling-browser.js` | 3 | 0.6 s | 0.4 s | 0.5 s | 9 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-general.js` | 7 | 0.5 s | 0.1 s | 0.3 s | 21 | 0 | 0 |
| ✅ `spirit/app/testicle/test/script-sibling-node.js` | 6 | 0.8 s | 0.2 s | 0.4 s | 18 | 0 | 0 |
| ❌ `spirit/element/test/search-child-browser.js` | 63 | 22 s | 0.1 s | 1.1 s | 244 | ❌ 1 | 0.004 |
| ✅ `spirit/element/test/search-child-general.js` | 41 | 5.6 s | 0.5 s | 2.5 s | 589 | 0 | 0 |
| ❌ `spirit/testicle/run/browser/script.js` | 258 | 96 s | 0.2 s | 3.6 s | 3894 | ❌ 6 | 0.002 |
| ✅ `spirit/testicle/run/node/script.js` | 3 | 4.2 s | 3.7 s | 4 s | 35 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 415 | 14 s | 0.1 s | 4.1 s | 32376 | ❌ 46 | 0.001 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
