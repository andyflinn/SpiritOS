# The general tests

**Written Saturday, December 19, 2026, 02:11 UTC on Andy Flinn, the Monster by publishdata at `b33f5e325`.**

| test | reach | slowest | fastest | average | green | red | probability of failure |
|---|---|---|---|---|---|---|---|
| ✅ `spirit/testicle/run/browser/script.js` | 456 | 42 s | 0.3 s | 1 s | 5869 | 0 | 0 |
| ❌ `spirit/testicle/run/node/script.js` | 3 | 46 s | 2.2 s | 18 s | 80 | ❌ 1 | 0.012 |
| ❌ `spirit/testicle/run/none/script.js` | 644 | 64 s | 1 s | 2.7 s | 54206 | ❌ 8 | 0 |

<sub>test: the general test; ✅ when none of its checks is red.</sub><br>
<sub>reach: how many script files it tested.</sub><br>
<sub>slowest: its longest run on one script file, in seconds.</sub><br>
<sub>fastest: its shortest run on one script file, in seconds.</sub><br>
<sub>average: its mean run over the script files it tested, in seconds.</sub><br>
<sub>green: its checks that passed, all files together.</sub><br>
<sub>red: its checks that failed, all files together.</sub><br>
<sub>probability of failure: red checks over all its checks, from 0 to 1.</sub><br>
