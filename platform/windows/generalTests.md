# The general tests

**Written Tuesday, December 29, 2026, 07:39 UTC on Andy Flinn, the Monster by publishdata at `bcd1ff28b`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ❌ `spirit/testicle/run/browser/script.js` | 501 | 14 s | 0.1 s | 1.1 s | 7183 | ❌ 2 | 0 |
| ❌ `spirit/testicle/run/node/script.js` | 114 | 18 s | 0.1 s | 0.9 s | 1797 | ❌ 10 | 0.006 |
| ❌ `spirit/testicle/run/none/script.js` | 106 | 34 s | 0.3 s | 1.8 s | 10507 | ❌ 3 | 0 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
