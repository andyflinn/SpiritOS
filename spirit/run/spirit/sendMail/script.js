'use strict';
require('../script.js');


const fs = require('fs');
const path = require('path');
const mailgun = spirit.requireScript('spirit/sendMail/mailgun/script.js');


function createSender(rootDir, options) {
  let v = null;
  try { v = JSON.parse(fs.readFileSync(path.join(String(rootDir || ''), 'spirit', 'state', 'mail.json'), 'utf8')); } catch (e) { return null; }
  if (!v || typeof v !== 'object') return null;
  const name = String(v.driver || '').trim();
  if (name !== 'mailgun') return null;
  let made = null;
  try { made = mailgun.create(v, options && options.fetch); } catch (e) { made = null; }
  return made && typeof made.send === 'function' ? { driver: name, send: made.send } : null;
}

module.exports = { createSender: createSender };
