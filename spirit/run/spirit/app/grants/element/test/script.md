# spirit/app/grants/element/script.js

The Grants app (apiAuth/G1.6; goal/G41.5, G41.13, G41.14, G41.16, G41.32, G43.24): the owner's screen for who may call
which api. Intrinsic by its own `manifest.json`, so it shows on every face, the loopback face's and a relay face's alike
(Andy, Q1: *"Of course on both, how else can i give someone access when i travel?"*). Its test is `./grants.js`; its
manifest, its tile and its opening in a real Chrome are judged in its wrapper part (below).

It is a wrapper (Andy: *"no i want those apps to basically be wrappers for spirit/element/ things...."*): its Grants tab is
the grants panel, which knows no table of its own; this app configures it (*"the callers (Grants and agent shell apps
should boody well know how to configure the damn grantsPanel element"*). The node's grants table, once this app's, is the
panel's `grantsPanel.nodeGrants` since goal/G43.24, and what the panel draws and does is the panel's
(`spirit/element/search/grant/grantsPanel/test/script.md`).

## Requirements

- **Mounted the new shell's way** (Andy: *"box that these apps must mount in the new format of the new shell."*), as
  `spirit/app/file/element/script.js` is: it sets `spirit.required.spirit.app.grants.element = { create(container, opts) -> { destroy() } }`. No
  `spirit.shell.activateApp`; nothing of the old shell (no `shellCreateListSearch`, no `api.ui.elements`, no
  `apiBranchSelector`).
- **A wrapper**: it loads `spirit/element/search/grant/grantsPanel/script.js`, `spirit/element/tabContainer/script.js` and
  `spirit/element/bundleEditor/script.js` through `spirit.requireScript` (rule/26), and nothing else. It asks nothing itself (no verb,
  no api, no auth verb, no cache of its own) and draws nothing itself (no markup, no list, no selector).
- `create(container)` empties the container and makes one `tabContainer` in it with two tabs: `grants` (*Grants*), then
  `bundles` (*Bundles*).
  - The Grants tab is the grants panel, made in the tab's box: `ids` the contacts' table,
    `spirit.contact.search`; `grants` the node's own, `grantsPanel.nodeGrants`; nothing else, no api.
  - The Bundles tab is the bundle editor, made in the tab's box, handed this app's own tabContainer to open each
    bundle's tab in (Andy: *"in the Grants app, this will be the grant app's tabContainer."*) and a `tabLabel` naming each
    tab owner-bundle, `node` when no owner is said (Andy: *"Grants: <owner>-<bundle>."*); nothing else, no api.
- An element refused, the container says that element's error, `<path> could not be loaded: <reason>` (goal/G49.75: a use finding its part's error writes the error's message in its place).
- `destroy()` destroys the tabs and empties the container; destroyed before its elements load, nothing is made.

## goal/G41.32, in a real browser on the provided node

On the node and the browser its runner provides, starting none of its own (goal/G49.70), the Grants app opened from its tile in the shell app on `/face.html`, the box's
bundle lines judged by real clicks: no Edit or Delete in the pane; a row pressed opens a closable tab in the app's own tab
row, named owner-bundle (Andy: *"the tabs should name owner-bundle"*), its close button small and on the tab's right; the
same row again makes that tab active; the close button takes the tab away and the bundle stays. The branchEditor has a
rowForm below the others: ❌, *"Delete <bundle-name> bundle and branches"*, an arming button: one press only arms, the
second deletes and the tab closes. A bundle deleted at the door closes its tab. A server's bundle opens read-only, with no
form and no Delete, and the node refuses its delete. Nothing makes a server's bundle any more (node-owned adds alone since
goal/G41.32, no bundle sync since goal/G43.20), so the test plants one in the provided node's node.db, owned by desk, as a
node.db made before holds it. The bundles and the row it plants are taken away before it plants and again after. With no tabContainer configured, as in the agent app for now, the
pane has no Edit or Delete, and a press throws nothing.

goal/G49.73, the grant's name on the page (Andy: *"I WANT TO SEE THE LABEL, IT IS VISIBLE IN THE CONTACT PICKER!!!! THE
GRANT IS ADDED TO THE LIST, THE LABEL IS NOT VISIBLE"*): the test plants a contact the node knows only by the name it gives
itself, its own label empty, adds a grant to it through the node, opens the Grants tab and finds that name in the list,
with no reload. Red on the grant auth before bd01744e0. The grant and the contact row are taken away after.

## What its test must try to break

- Anything the app asks, keeps or draws itself.
- A Grants tab that is not the panel, a panel handed another ID table or grants table, or an api handed.
- A Bundles tab whose tabs open elsewhere than this app's tab row, or are named otherwise than owner-bundle.
- A mount through the old shell; something made after destroy.

## The wrapper part: spirit/app/grants/element/script.js: Grants, a wrapper mounted the new shell's way

goal/G43.24, requirements 1 to 7, for Grants. Its test is the wrapper part of `./element.js`: the tree read as it is, `./element.js` run (its own checks, not this part again), then a real node on a lab node reset to the files under test (goal/G47.3) (tracked and new, not ignored) and real clicks in a real Chrome on `/face.html`, on the shell app (`spirit/element/script.js`) as boot.js draws it.

Andy: *"i just moved them, didn't fix the manifest."* (4f01465b: shell/info is spirit/app/info/, shell/grants is spirit/app/grants/), *"no i want those apps to basically be wrappers for spirit/element/ things...."*, and *"box that these apps must mount in the new format of the new shell."*

### Requirements

#### 1. The manifest

- its `manifest.json` holds what file's holds, the new form (goal/G49.32: flat, as spirit/type/object/manifest/script.js has it; what kind of app it is, its folders say): `{icon, label, intrinsic: true}` and nothing else, no description; its face `element/script.js`; no `server/script.js` and no `cgi/script.js`, so the node starts nothing for it; `spirit.isAppPath` takes it, and no `grants.json` is left. Its face, `element/script.js`, is what the page loads.
- Icon and label as they were: Grants 🔒.
- Q1, the old description sentence: *"it goes."*

#### 2. Intrinsic by its own `manifest.json`

- The node's `app.search` lists grants intrinsic, so always active. (Its leaving coreFiles.js's INTRINSIC list is `spirit/fs/coreFiles/test/script.js`; the old shell's list, the old shell-infoGrants test, gone with the old shell in goal/G43.30.)

#### 3. In the shell as before

- With nothing pressed, the shell shows its tile.
- Grants' tile opens Grants: its Grants and Bundles tabs, the grants panel configured (no "not configured"), one bar in view, `🔒 Grants`.

#### 4 and 5. The move

Done: its test runs from its new place, and `shell/` is gone. Their checks are dropped (goal/G47.1); a require of a file that is not there is `spirit/testicle/test/any/moduleRules/script.js`'s.

#### 6. A wrapper of spirit/element/

- `grants.js` loads only `spirit/element/` scripts, through `spirit.requireScript`; names no `data.js` script (no data branch of its own); calls no verb (`.verb(`, `spirit.callOutcome`, `callDialog`, `fetch`, relay.status, node.card, auth.search/grant/revoke); draws no markup of its own.
- (Grants' data source, in grantsPanel, is the authSource part of `spirit/element/search/grant/grantsPanel/test/script.js`.)

#### 7. The new shell's way

- No `spirit.shell.activateApp` in `grants.js`.
- On the page, `spirit.requireScript('spirit/app/grants/element/script.js')` sets `spirit.required.spirit.app.grants.element`, whose `create(container, opts)` draws into the container and answers `{ destroy() }`.
