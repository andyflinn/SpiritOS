# The general tests

**Written Sunday, December 20, 2026, 18:56 UTC on andy-ubuntu by publishdata at `492b10dd9`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 464 | 32 s | 0.2 s | 0.8 s | 6017 | ❌ 13 | 0.002 |
| ✅ `spirit/testicle/run/node/script.js` | 1 | 43 s | 43 s | 43 s | 39 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 646 | 4.9 s | 0.8 s | 1.6 s | 58749 | ❌ 27 | 0 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
