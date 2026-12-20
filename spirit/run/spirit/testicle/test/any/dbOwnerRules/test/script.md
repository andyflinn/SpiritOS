# spirit/testicle/test/any/dbOwnerRules/script.js

The general rule that a database file is named and opened by one script, its owner (goal/G49.75; Andy: *"ANY KIND OF determination for files or whatever should only live in ONE MOTHERFUCKING PLACE"*, and on three counts of owed classifications: *"how often are fuck-ups traces to hand-rolled/same-shit occurrences of code!"*). A second script that opens the file writes its own queries beside the owner's, and the two drift.

## Requirements

- Each database file has one owner, written in the rule: node.db spirit/nodeStore/script.js, testicle.db spirit/app/testicle/database/script.js (the engine, publishdata and the analyze job open it there), desk.db, chat.db and agent.db their app's engine.
- A product script (one whose folder is not test) that names a database file in a string, bare or as the last part of a path, is red unless it is that file's owner. A database with no owner in the rule is red wherever it is named.
- A product script that opens a sqlite database itself (DatabaseSync in its code, not inside a string) is red unless it owns a database, whatever file it opens: a copy of another's file, or one handed in by path, is still a second set of queries.
- The rule itself writes every owner and the opener's name down as data, and is no stray.
- A name that only contains a database name, such as `testicle.dbx` or words around it, is no database file.
- Run with no script, it judges every product script of the tree; handed one, that script alone.

## Its test

`./script.js`: the names found in planted text, bare, at the end of a path and in each quote, once each; testicle.db named outside testicle's database script is red, by its name and by its whole path; each owner names its own database freely and is red on another's; an open in code is found and one inside a string is not; a script that is no owner and opens a database is red, an owner opens freely; the rule itself is no stray, the same text elsewhere is; a database with no owner is red. Then checks, over a tree planted in a temp folder, finds the planted name red, the owner green, and leaves the suite out.
