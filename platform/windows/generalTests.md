# The general tests

**Written Thursday, December 31, 2026, 16:32 UTC on Andy Flinn, the Monster by publishdata at `eaeba381b`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 499 | 14 s | 0.1 s | 1.1 s | 7218 | ❌ 2 | 0 |
| ❌ `spirit/testicle/run/node/script.js` | 122 | 18 s | 0.2 s | 0.8 s | 1960 | ❌ 3 | 0.002 |
| ❌ `spirit/testicle/run/none/script.js` | 116 | 35 s | 0.3 s | 1.8 s | 11341 | ❌ 1 | 0 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
