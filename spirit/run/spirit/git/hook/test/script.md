# spirit/git/hook/script.js — its own test

The repo's pre-push hook (goal/G49.75). Andy: *"a fucking commit-hook that helps keep other nodes from commiting/pushing their script.json changes to https://github.com/andyflinn/SpiritOS"*, *"the labs repo NEEDS to be unrestricted"*, and *"anybody that clones the repo on github can reconfigure that, but that's out of my control"*. Who owns the repo, `spirit/git/owner/script.js` answers.

## Requirements

- Its folder holds `pre-push`, a shell script git runs before a push, which starts this script through the server script's `--run`, handing on git's arguments and its input.
- Its folder also holds `pre-commit`, which starts `spirit/git/judged/script.js` (its own spec says what it refuses).
- Started, it reads the remote's name and address from its arguments and git's lines from its input. A push to any address but github.com/andyflinn/SpiritOS (over https or ssh) passes untouched.
- A push to that address whose commits the remote does not hold carry a `test/script.json`, from a node that is not the repo owner, is refused: it ends with 1 and names the files. Any other push passes.
- It hands out `aimsAtSpiritRepo(url)`, `pushedFiles(lines, remote, cwd)`, `refused(files, owner)`, `install(run)` and `HOOKS_AT`, its folder in the repository.
- `install(run)` points the clone's `core.hooksPath` at its folder, only when `run` is that clone's own `spirit/run`: a scratch node in a folder inside a checkout changes nothing there (Andy: *"no fucking test is supposed to touch the node that launches the tests!"*). The node calls it once at its start, so every node's clone has the hook; git takes no hook from a repository by itself.

## Its test

`./script.js`: the exports; pre-push and what it starts; the address check; refused with and without the owner; the files of commits origin lacks, on a scratch clone; the hook started as a process on scratch clones: refused naming the record, passing with no record, passing on another remote; install setting core.hooksPath on a scratch clone handed its spirit/run, and changing nothing handed a folder deeper in it.
