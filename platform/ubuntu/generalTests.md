# The general tests

**Written Friday, December 18, 2026, 19:49 UTC on andy-ubuntu by publishdata at `4525a86ea`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/testicle/run/browser/script.js` | 456 | 35 s | 0.2 s | 1.5 s | 5913 | 0 | 0 |
| ✅ `spirit/testicle/run/node/script.js` | 1 | 33 s | 33 s | 33 s | 39 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 494 | 7.2 s | 0.1 s | 1.5 s | 42289 | ❌ 51 | 0.001 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
