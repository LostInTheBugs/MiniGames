// Repository consistency: versions, changelogs, no third-party script.
'use strict';
const fs = require('fs'), path = require('path'), { ROOT, check } = require('./lib');
const GAMES = ['aiguilleur', 'arkanoid', 'catadventure', 'drones', 'firefighter', 'floodcity', 'frogger', 'illuminations', 'neige', 'panne', 'potager', 'serveurs', 'soiree', 'tour'];
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
exports.tests = {
  'every game has the same copies of the shared files'() { require('child_process').execFileSync(process.execPath, [path.join(ROOT, 'shared/sync.js'), '--check']); },
  'the offline file list is up to date'() { require('child_process').execFileSync(process.execPath, [path.join(ROOT, 'shared/offline.js'), '--check']); },
  'each game shows the same version everywhere'() {
    for (const g of GAMES) {
      const v = read(`${g}/VERSION`).trim();
      check(/^20\d\d\.\d\d\.\d{3}(-c\d+)?$/.test(v), `${g}: bad version ${v}`);
      check(read(`${g}/version.json`).includes(`"${v}"`), `${g}/version.json is not ${v}`);
      check(read(`${g}/index.html`).includes(v), `${g}/index.html does not contain ${v}`);
      check(read(`${g}/CHANGELOG.md`).includes(v), `${g}/CHANGELOG.md has no entry for ${v}`);
      check(read(`${g}/README.md`).includes(v), `${g}/README.md does not mention ${v}`);
      check(read('README.md').includes(v), `README.md does not mention ${g} ${v}`);
    }
    check(read('CHANGELOG.md').includes(read('VERSION').trim()), 'CHANGELOG.md has no entry for the repository version');
  },
  'a release tag matches the version of its game'() {
    const tag = process.env.GITHUB_REF_TYPE === 'tag' && process.env.GITHUB_REF_NAME; if (!tag) return;
    const g = tag.split('-')[0]; check(tag === `${g}-${read(`${g}/VERSION`).trim()}`, `tag ${tag} but ${g}/VERSION is ${read(`${g}/VERSION`).trim()}`);
  },
  'no script loaded from another site'() {
    for (const g of GAMES) check(!/<script[^>]+src=["']https?:/i.test(read(`${g}/index.html`)), `${g} loads a remote script`);
  },
};
