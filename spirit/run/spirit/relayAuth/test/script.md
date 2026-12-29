# spirit/relayAuth/script.js — its own test

`./script.js` holds what is relayAuth's own; its keys, signatures and grants are judged where they are used (apiAuth,
contacts, faceHome, relay).

## The node's identity, kept in memory once read

The node keeps its identity in memory once read, rather than reading `identity.json` from disc and parsing its key on
every owner call, on its one thread. This check exists so that the caching is not taken out.

In a child process, on a scratch state folder: an identity saved, then asked fifty times, every read of `identity.json`
counted.

- Asked fifty times, it is read from disc once.
- Each caller gets its own copy: what one caller changes, the next does not get.
- After `saveIdentity`, the next ask reads `identity.json` again, and has the new name.

## What its test must try to break

An identity read from disc on every ask; one object shared by every caller; a save that leaves the old identity kept.

## No hint signature

A post carries no hints: the node sends none, there is no hint signature, and the relay does not take a post with
hints. relayAuth hands out neither `hintMessage` nor `hintsSigned`.
