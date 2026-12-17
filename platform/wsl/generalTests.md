# The general tests

**Written Thursday, December 17, 2026, 15:25 UTC on andy-wsl by publishdata at `db194bcf0`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/testicle/run/browser/script.js` | 455 | 36 s | 0.1 s | 3.6 s | 5900 | 0 | 0 |
| ✅ `spirit/testicle/run/node/script.js` | 352 | 5.2 s | 0.2 s | 0.7 s | 3615 | 0 | 0 |
| ✅ `spirit/testicle/run/none/script.js` | 11 | 2.2 s | 1.2 s | 1.6 s | 939 | 0 | 0 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
