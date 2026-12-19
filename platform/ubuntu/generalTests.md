# The general tests

**Written Saturday, December 19, 2026, 20:01 UTC on andy-ubuntu by publishdata at `ad541bc53`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 458 | 20 s | 0.2 s | 1 s | 5804 | ❌ 175 | 0.029 |
| ✅ `spirit/testicle/run/node/script.js` | 1 | 40 s | 40 s | 40 s | 39 | 0 | 0 |
| ❌ `spirit/testicle/run/none/script.js` | 573 | 7.2 s | 0.1 s | 1.5 s | 50505 | ❌ 381 | 0.007 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
