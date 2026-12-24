# spirit/app/testicle/engine/repair/script.js

testicle's repair of its world before each suite (goal/G49.70, Andy: *"the risk of using the common, provided node is: all following tests might fail if the node is not repaired for every suite"*, *"and extra tabs are cleared before every suite"*).

`repair(env)` takes the world's environment (SPIRIT_MOUNT_BASE, SPIRIT_MOUNT_RUN, SPIRIT_CHROME_PORT) and:

- asks the node a plain question (spirit.branch); no answer within 3 s means not alive, and nothing else is done; the engine then starts its world again;
- turns on every app of the world's tree with a server (spirit.app.active), testicle itself excepted, and waits until each answers its debug verb, at most 3 s an app, so a suite is not handed a node still starting the servers it just turned on;
- disposes every browser context in the one Chrome, so the tabs suites opened go and the default tab stays;
- answers `{ alive, apps, tabs }`: whether the node answered, how many apps it turned on, how many browser contexts it disposed.

Handed no world it answers not alive at once. The third test needs the world testicle provides; run by hand without one it is red by name.
