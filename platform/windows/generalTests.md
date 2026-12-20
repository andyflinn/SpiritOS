# The general tests

**Written Sunday, December 20, 2026, 03:59 UTC on Andy Flinn, the Monster by publishdata at `05da6a3f4`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 463 | 15 s | 0.3 s | 1.1 s | 5839 | ❌ 134 | 0.022 |
| ❌ `spirit/testicle/run/node/script.js` | 318 | 36 s | 0.3 s | 1.1 s | 3546 | ❌ 3 | 0.001 |
| ❌ `spirit/testicle/run/none/script.js` | 646 | 32 s | 1 s | 2.8 s | 55520 | ❌ 325 | 0.006 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
