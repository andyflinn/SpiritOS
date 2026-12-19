'use strict';
(function () {


var PEER_FILE_HEX = '0123456789abcdef';

function nameFromKey(publicKey) {
  var key = String(publicKey == null ? '' : publicKey);
  if (!key) return '';
  var out = '';
  for (var i = 0; i < key.length; i++) {
    var code = key.charCodeAt(i);
    if (code >= 0xff) {
      out += 'ff' +
        PEER_FILE_HEX.charAt((code >> 12) & 0xf) + PEER_FILE_HEX.charAt((code >> 8) & 0xf) +
        PEER_FILE_HEX.charAt((code >> 4) & 0xf) + PEER_FILE_HEX.charAt(code & 0xf);
      continue;
    }
    out += PEER_FILE_HEX.charAt((code >> 4) & 0xf) + PEER_FILE_HEX.charAt(code & 0xf);
  }
  return out;
}

function keyFromName(name) {
  var n = String(name == null ? '' : name).trim().toLowerCase();
  if (!n) return '';
  if (!/^[0-9a-f]+$/.test(n) || n.length % 2 !== 0) return '';
  var out = '';
  for (var i = 0; i < n.length; i += 2) {
    var byte = parseInt(n.substr(i, 2), 16);
    if (byte === 0xff) {
      if (i + 6 > n.length) return '';
      out += String.fromCharCode(parseInt(n.substr(i + 2, 4), 16));
      i += 4;
      continue;
    }
    out += String.fromCharCode(byte);
  }
  return out;
}

var PEER_FILE_PREFIX = 'peerfile-';

function fileName(publicKey, extension) {
  var name = nameFromKey(publicKey);
  if (!name) return '';
  var ext = extension === undefined ? '.json' : String(extension || '');
  return PEER_FILE_PREFIX + name + ext;
}

function keyFromFileName(fileName, extension) {
  var f = String(fileName == null ? '' : fileName);
  var ext = extension === undefined ? '.json' : String(extension || '');
  if (ext && f.slice(-ext.length).toLowerCase() === ext.toLowerCase()) {
    f = f.slice(0, f.length - ext.length);
  }
  if (f.slice(0, PEER_FILE_PREFIX.length).toLowerCase() === PEER_FILE_PREFIX) {
    f = f.slice(PEER_FILE_PREFIX.length);
  }
  return keyFromName(f);
}

if (typeof process !== 'undefined' && process.versions && process.versions.node) {
  module.exports = {
    PREFIX: PEER_FILE_PREFIX,
    nameFromKey: nameFromKey,
    keyFromName: keyFromName,
    fileName: fileName,
    keyFromFileName: keyFromFileName,
  };
} else if (typeof window !== 'undefined') {
  if (typeof module !== 'undefined' && module) module.exports = {
    PREFIX: PEER_FILE_PREFIX,
    nameFromKey: nameFromKey,
    keyFromName: keyFromName,
    fileName: fileName,
    keyFromFileName: keyFromFileName,
  };
}
}());
