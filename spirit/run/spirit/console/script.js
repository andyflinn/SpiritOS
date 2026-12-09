'use strict';
require('../script.js');
if (require.main === module) {
  const words = process.argv.slice(2).join(' ');
  if (!words) spirit.requireScript('spirit/console/loop/script.js').start();
  else spirit.requireScript('spirit/console/command/script.js').run(words).then(function (r) {
    if (r.out) console.log(r.out);
    if (typeof r.printed === 'function') r.printed();
    process.exit(Number.isInteger(r.exit) ? r.exit : (r.ok ? 0 : 1));
  });
}
