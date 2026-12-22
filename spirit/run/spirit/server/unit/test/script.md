# spirit/server/unit/test/script.js

The test of `spirit/server/unit/script.js`: `own({ cgroup, pid, systemctl })`, which answers the systemd unit a server process may act on as its own, `{ unit, user, cgroup }`, or `null`.

A relay started by systemd moves its unit's memory cap and lets the unit restart it (`spirit/server/script.js`, `setServiceCap` and `restartPolicy`). Any process started under a unit inherits `INVOCATION_ID`, so a scratch relay that a suite started inside a node's unit took that unit for its own and capped it at twice its RAM limit: on Andy's Ubuntu box, labMaster's unit, holding his node, was capped at 512 MB and killed within a minute (ubi, goal/G49.75, 2026-12-22). A process owns its unit only when it is the unit's main process.

- It loads and hands out `own`.
- The unit is the last segment of the process's cgroup path (its `0::` line), and only when it is a `.service` other than `user@<uid>.service`: a process in an editor's scope sits under `user@<uid>.service` and is in no unit of its own (the old code took that for its unit). Under `user@<uid>.service` a unit is a user unit, and systemctl is asked with `--user`.
- systemctl is asked `show -p MainPID --value <unit>`; the process owns the unit only when that is its own pid.
- A process inside a unit whose main process is another owns no unit: the scratch relay's case.
- A process in no service, as one an editor starts in its scope, owns no unit, and systemctl is not asked.
- systemctl failing, answering 0, or throwing: no unit.
