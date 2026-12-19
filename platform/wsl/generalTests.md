# The general tests

**Written Saturday, December 19, 2026, 02:11 UTC on andy-wsl by publishdata at `d81fdb1fe`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/testicle/run/browser/script.js` | 456 | 36 s | 0.1 s | 3.5 s | 5914 | 0 | 0 |
| ✅ `spirit/testicle/run/node/script.js` | 12 | 21 s | 0.5 s | 2.6 s | 184 | 0 | 0 |
| ✅ `spirit/testicle/run/none/script.js` | 13 | 6.7 s | 0.1 s | 2.5 s | 1127 | 0 | 0 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
