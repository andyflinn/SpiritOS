# The general tests

**Written Sunday, December 20, 2026, 03:57 UTC on andy-wsl by publishdata at `05da6a3f4`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 463 | 32 s | 0.1 s | 1.8 s | 5905 | ❌ 26 | 0.004 |
| ✅ `spirit/testicle/run/node/script.js` | 125 | 18 s | 0.4 s | 0.9 s | 1209 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 3 | 2.5 s | 1.6 s | 2.2 s | 242 | ❌ 8 | 0.032 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
