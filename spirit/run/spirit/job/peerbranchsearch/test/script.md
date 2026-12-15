# spirit/job/peerbranchsearch/script.js — its own test

The interface of the peer branch search job: one verb, run, served by its cgi.

- It loads, and its `verbs` is exactly `['run']`.
- Its manifest and run.json stand beside it.

## What its test must try to break

A second verb added to the interface; a missing manifest.
