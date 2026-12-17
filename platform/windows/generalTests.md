# The general tests

**Written Thursday, December 17, 2026, 16:13 UTC on Andy Flinn, the Monster by publishdata at `496ce39aa`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 455 | 57 s | 0.2 s | 3.8 s | 5839 | ❌ 37 | 0.006 |
| ❌ `spirit/testicle/run/node/script.js` | 526 | 75 s | 0.2 s | 1 s | 5302 | ❌ 18 | 0.003 |
| ❌ `spirit/testicle/run/none/script.js` | 644 | 19 s | 0.1 s | 4 s | 53646 | ❌ 35 | 0.001 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
