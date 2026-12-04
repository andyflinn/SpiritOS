# spirit/grant/script.js — its own test

THE TESTS OF spirit/grant/script.js, the spirit.grant branch, and of no other script (goal/G49.21, box v24: "the grant table, a new
branch", "spirit/grant/script.js (the spirit.grant branch, a table interface)", "spirit/grant/client/script.js", "verbs: search,
get, add, delete"; the auth tables as orthogonal branches of their own, the old auth folder "finally deleted").

## What it judges

- spirit/grant/script.js is there and loads
- spirit/grant/client/script.js is there
- its verbs are exactly add, delete, get and search
- a scratch node comes up, and its api is read
- the node serves spirit.grant with its four verbs
- the node serves no auth branch any more
- spirit.grant.add gives a key a served path
- spirit.grant.search finds that grant
- spirit.grant.delete takes it back, and search no longer finds it
- the old auth.grant is no verb of the node any more
- the node serves spirit.contact with faceable, and no branch named contact
- spirit.grant.add grants spirit.contact.faceable to a key, search finds it, and delete takes it back
