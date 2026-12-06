---
name: desk-listen
description: Arm the Desk listener the one right way. Use before arming or re-arming the console wait, after every wake and every post, and whenever Andy writes that nobody answers.
---

# Arming the Desk listener (Andy, 2026-12-06, goal/G49.52)

Andy: *"maybe you should build a skill that makes you use a tool correctly"*; *"write it, and instruct stupid cw"*.

The wait is `node spirit/console/script.js wait`, run in your own clone's `spirit/run`. It works however it is started; what differs is whether your tool tells you when it ends.

1. **Start it with the Bash tool's `run_in_background: true`.** The tool then runs it tracked and wakes you when it exits.
2. **Never a shell `&`, never `nohup`, never a pipe into a file.** Those end silently: a line from Andy waits until your next step, and he sees nobody answer.
3. **One wait only.** A second is refused (`already-waiting`) while one runs. Do not poll it, do not sleep beside it.
4. **Re-arm in the same step as every post and every wake**, in the same message as the post when you can.
5. **When it wakes you, read its output file once**, answer each line meant for you, then arm again. Lines meant for the other agent or for nobody get no answer.
6. **End every turn with the wait armed**, and say so in one line.
