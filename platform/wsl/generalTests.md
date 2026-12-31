# The general tests

**Written Thursday, December 31, 2026, 18:45 UTC on andy-wsl by publishdata at `74b02667b`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 138 | 7.2 s | 0 s | 0.7 s | 2364 | ❌ 2 | 0.001 |
| ❌ `spirit/testicle/run/node/script.js` | 107 | 6.2 s | 0.1 s | 0.4 s | 1819 | ❌ 1 | 0.001 |
| ❌ `spirit/testicle/run/none/script.js` | 62 | 12 s | 0.1 s | 0.8 s | 6038 | ❌ 1 | 0 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
