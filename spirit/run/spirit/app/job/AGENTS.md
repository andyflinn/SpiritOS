# job: Job Monitor, for agents

The job monitor: the node's jobs, their state and their logs.

- Its id is spirit.app.job, its folder spirit/app/job.
- It is a face, its tile in the shell.
- Intrinsic: always on, part of every node.

## Its verbs

It answers no verbs of its own. An agent works with what it shows through the branches its face calls.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
