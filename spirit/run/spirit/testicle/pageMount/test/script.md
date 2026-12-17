# spirit/testicle/pageMount/script.js

The one load of a script alone on the mount page, `spirit/app/testicle/pages/mount.html?module=<script>`, for the page rules and the classifier (goal/G49.70: a production script loads no test file, so the classifier no longer takes it from the page rules).

- `loadMount(P, page, node, rel)`: puts `WATCH` on the page for its next document, opens the mount page for `rel` on `node`, waits for the mount box's report to leave loading, then for the page to go quiet (`quietOf`). It writes onto `P` and hands `P` back: `debugStatus`, the mount page's status (nothing more when it is not 200); `report`, what the mount page tells (state, error, loaded, exposed and loadErrors), so the classifier classifies from that one load; `pageNames` and `pageLexical`, the page's global names; `thrown`, `errors` and `missing`, counted from this load's messages only; `leaked`, the names the script alone puts on a bare window. It takes `WATCH` off the page before it answers.
- `staged(P)`: what a load is: `mounted` when the report says mounted; `no element`, with `P.noElement`, when the script places or hands back no element with a create; otherwise `P` as it was.
- `quietOf(page)`: a wait that ends when the watch counts no call still out, at most 2 s, and two frames after.
- `WATCH`: the page script that counts the page's calls, watches and writes for the page rules, under `document["spirit/testicle/test/browser/pageRules"]`.
