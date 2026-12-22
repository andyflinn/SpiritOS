# The general tests

**Written Tuesday, December 22, 2026, 14:24 UTC on andy-wsl by publishdata at `137de2118`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/testicle/run/browser/script.js` | 464 | 32 s | 0.2 s | 1.9 s | 5970 | 0 | 0 |
| ❌ `spirit/testicle/run/node/script.js` | 1 | 9 s | 9 s | 9 s | 37 | ❌ 2 | 0.051 |
| ❌ `spirit/testicle/run/none/script.js` | 1 | 11 s | 11 s | 11 s | 252 | ❌ 2 | 0.008 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
