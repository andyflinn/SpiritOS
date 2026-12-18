# The general tests

**Written Friday, December 18, 2026, 05:36 UTC on andy-wsl by publishdata at `611f28485`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/testicle/run/browser/script.js` | 456 | 36 s | 0.1 s | 3.6 s | 5910 | 0 | 0 |
| ✅ `spirit/testicle/run/node/script.js` | 1 | 14 s | 14 s | 14 s | 39 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 1 | 12 s | 12 s | 12 s | 245 | ❌ 5 | 0.02 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
