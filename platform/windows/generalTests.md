# The general tests

**Written Tuesday, December 15, 2026, 07:45 UTC on Andy Flinn, the Monster by publishdata at `d539b1048`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 271 | 154 s | 0.2 s | 4.1 s | 3944 | ❌ 34 | 0.009 |
| ❌ `spirit/testicle/run/node/script.js` | 60 | 114 s | 0.6 s | 5.2 s | 696 | ❌ 4 | 0.006 |
| ❌ `spirit/testicle/run/none/script.js` | 464 | 24 s | 0.2 s | 5.9 s | 38058 | ❌ 320 | 0.008 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
