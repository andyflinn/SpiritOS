# spirit/fs/filter/label/script.js

One of the fs cache's flag conditions, beside live and debug (goal/G49.75, box section App and branch state: the fs tree's folder rows: "The label and icon an app was given (app.label, app.icon) are in node.json too, so they ride on the same row"). It answers, for a folder, the label the owner gave the app: spirit/state/<app>/node.json's label, a string; no file, no json, no label or one that is no string answers the empty string, and only a folder under spirit/app can have one.

The checks: it is a function of the shape the fs cache's writer asks it with, and it answers as above.
