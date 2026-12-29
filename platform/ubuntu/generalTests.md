# The general tests

**Written Tuesday, December 29, 2026, 07:59 UTC on andy-ubuntu by publishdata at `c4eedee41`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 501 | 12 s | 0 s | 0.8 s | 6831 | ❌ 22 | 0.003 |
| ❌ `spirit/testicle/run/node/script.js` | 118 | 13 s | 0.1 s | 0.4 s | 1876 | ❌ 8 | 0.004 |
| ❌ `spirit/testicle/run/none/script.js` | 62 | 13 s | 0.1 s | 0.7 s | 6042 | ❌ 14 | 0.002 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
