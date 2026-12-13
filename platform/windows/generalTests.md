# The general tests

**Written Sunday, December 13, 2026, 17:36 UTC on Andy Flinn, the Monster by publishdata at `e25f06c83`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 271 | 54 s | 0.2 s | 3.6 s | 3947 | ❌ 6 | 0.002 |
| ❌ `spirit/testicle/run/node/script.js` | 60 | 119 s | 0.6 s | 5.2 s | 686 | ❌ 14 | 0.02 |
| ❌ `spirit/testicle/run/none/script.js` | 440 | 24 s | 0.2 s | 5.9 s | 35355 | ❌ 109 | 0.003 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
