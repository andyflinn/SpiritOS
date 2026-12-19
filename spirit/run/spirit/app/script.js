'use strict';
spirit.requireScript('spirit/app/client/script.js');
module.exports = {
  verbs: ['search', 'active', 'label', 'icon'],
  functions: { search: 'searchApp', active: 'activeApp', label: 'labelApp', icon: 'iconApp' },
};
