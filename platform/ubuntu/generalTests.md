# The general tests

**Written Friday, December 18, 2026, 08:53 UTC on andy-ubuntu by publishdata at `6eb8e01c5`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 370 | 178 s | 0.1 s | 3.5 s | 4821 | ❌ 289 | 0.057 |
| ❌ `spirit/testicle/run/node/script.js` | 4 | 33 s | 1.1 s | 9.5 s | 92 | ❌ 1 | 0.011 |
| ❌ `spirit/testicle/run/none/script.js` | 294 | 16 s | 0.1 s | 1.7 s | 24811 | ❌ 55 | 0.002 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
