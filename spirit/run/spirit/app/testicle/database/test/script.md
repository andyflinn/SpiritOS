# spirit/app/testicle/database/script.js

The one place testicle's database is named and opened (goal/G49.75, Andy: *"assert that functionalty is reached via an exposed interface, module level or branch level"*). Owed classifications were counted three ways in three places, one of them publishdata's own query on testicle.db; the general rule of database owners (83089006b) names this script the owner of testicle.db. The engine, publishdata and the analyze job open it here and hand the database to testicle's table scripts.

    file(dir) -> the path of testicle.db in dir, or in testicle's data folder of this run when dir is left out
    open({ dir, readOnly, busyMs }) -> a DatabaseSync on that file, its busy timeout busyMs (5000 when left out);
                                       with readOnly, null when the file is not there, and nothing is made;
                                       a writable open sets WAL and synchronous NORMAL, as spirit/nodeStore does: a commit
                                       waits on no disk flush (one per committed result made every suite wait on the disk)

Node only.

Its test judges: it loads and hands out both; file() names testicle.db in the run's testicle data folder and file(dir) in dir; a read-only open of a folder with no database answers null and makes no file; open makes the database writable; a read-only open reads what was written and refuses a write.
