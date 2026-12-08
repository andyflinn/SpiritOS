# spirit/app/adapter/script.js

The adapter between the node and the apps it runs: it knocks on an app's door, and names that door.

## !!! WHERE AN APP'S DOOR IS, AND WHY ITS NAME IS SHORT (goal/G49.58, step 5; Andy, 2026-12-08 15:14: "agreed. with a big fat note: document at the script.md of where it lives") !!!

**The door of an app is named by `pipePathFor(rootDir, dir, platform)`, in this file, and nowhere else.** Only the node names a door (the job engine calls it, `spirit/job/engine/script.js`); an app never names its own.

- **Windows**: a pipe, `\.\pipe\spirit-<12 characters of a hash of the checkout>-app-<the app's path in dots>`.
- **Linux and the rest**: a **socket** file in the machine's temp folder, `spirit-<12 characters of a hash of the checkout and the app's path>-<the app's last word>.sock`.

**Why short: a Linux socket's whole file path may hold at most 107 characters.** The door used to stand in the app's state folder, `<checkout>/spirit/state/app/<the app's folders>/door.sock`; with a lab tree's checkout of 66 characters the first cognitive job app's door was 129 characters, and every call to it answered *app-not-running*.

- **Nothing is stored**: the same checkout and app give the same name every time, so the node, a test and a person can all compute it. There is no table of hashes.
- **A spirit path is at most 107 bytes** (`spirit/type/string/path`), the same length: the longest folder path of the tree is 59.
- A spirit path never leaves `run://`; the socket is not one, it is the operating system's handle made from one, like the Windows pipe, which is not in the run folder either.
