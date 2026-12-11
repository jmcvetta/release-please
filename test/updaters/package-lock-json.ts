// Copyright 2021 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import {readFileSync} from 'fs';
import {resolve} from 'path';
import * as snapshot from 'snap-shot-it';
import {describe, it} from 'mocha';
import {expect} from 'chai';
import {PackageLockJson} from '../../src/updaters/node/package-lock-json';
import {Version} from '../../src/version';

const fixturesPath = './test/updaters/fixtures';

describe('PackageLockJson', () => {
  describe('updateContent v1', () => {
    it('updates the package version', async () => {
      const oldContent = readFileSync(
        resolve(fixturesPath, './package-lock-v1.json'),
        'utf8'
      );
      const packageJson = new PackageLockJson({
        version: Version.parse('14.0.0'),
      });
      const newContent = packageJson.updateContent(oldContent);
      snapshot(newContent.replace(/\r\n/g, '\n'));
    });
  });

  describe('updateContent v2', () => {
    it('updates the package version', async () => {
      const oldContent = readFileSync(
        resolve(fixturesPath, './package-lock-v2.json'),
        'utf8'
      );
      const packageJson = new PackageLockJson({
        version: Version.parse('14.0.0'),
      });
      const newContent = packageJson.updateContent(oldContent);
      snapshot(newContent.replace(/\r\n/g, '\n'));
    });
  });

  describe('updateContent v3', () => {
    it('updates the package version', async () => {
      const oldContent = readFileSync(
        resolve(fixturesPath, './package-lock-v3.json'),
        'utf8'
      );
      const packageJson = new PackageLockJson({
        version: Version.parse('14.0.0'),
      });
      const newContent = packageJson.updateContent(oldContent);
      snapshot(newContent.replace(/\r\n/g, '\n'));
    });
  });

  describe('updateContent v3 monorepo', () => {
    it('updates the package version', async () => {
      const oldContent = readFileSync(
        resolve(fixturesPath, './package-lock-v3-workspace.json'),
        'utf8'
      );
      const versionsMap = new Map();
      versionsMap.set('release-please-foo', new Version(2, 0, 0));
      versionsMap.set('release-please-bar', new Version(3, 0, 0));
      const packageJson = new PackageLockJson({
        version: Version.parse('14.0.0'),
        versionsMap,
      });
      const newContent = packageJson.updateContent(oldContent);
      snapshot(newContent.replace(/\r\n/g, '\n'));
    });
    it('updates dependency maps on the root workspace package', () => {
      const oldContent = JSON.stringify({
        name: 'release-please-root',
        version: '1.0.0',
        lockfileVersion: 3,
        packages: {
          '': {
            name: 'release-please-root',
            version: '1.0.0',
            dependencies: {'release-please-foo': '^1.0.0'},
            devDependencies: {'release-please-foo': '~1.0.0'},
            peerDependencies: {'release-please-foo': '>=1.0.0'},
            optionalDependencies: {'release-please-foo': '1.0.0'},
          },
          'node_modules/release-please-foo': {
            name: 'release-please-foo',
            version: '1.0.0',
          },
        },
      });
      const packageJson = new PackageLockJson({
        workspacePackage: 'release-please-root',
        updatePeerDependencies: true,
        versionsMap: new Map([
          ['release-please-root', new Version(1, 1, 0)],
          ['release-please-foo', new Version(2, 0, 0)],
        ]),
      });

      const updated = JSON.parse(packageJson.updateContent(oldContent));

      expect(updated.packages[''].version).to.equal('1.1.0');
      expect(updated.packages[''].dependencies['release-please-foo']).to.equal(
        '^2.0.0'
      );
      expect(
        updated.packages[''].devDependencies['release-please-foo']
      ).to.equal('~2.0.0');
      expect(
        updated.packages[''].peerDependencies['release-please-foo']
      ).to.equal('>=2.0.0');
      expect(
        updated.packages[''].optionalDependencies['release-please-foo']
      ).to.equal('2.0.0');
      expect(
        updated.packages['node_modules/release-please-foo'].version
      ).to.equal('1.0.0');
    });
    it('preserves root peer dependencies when workspace peer updates are disabled', () => {
      const oldContent = JSON.stringify({
        lockfileVersion: 3,
        packages: {
          '': {
            name: 'release-please-root',
            version: '1.0.0',
            devDependencies: {'release-please-foo': '^1.0.0'},
            peerDependencies: {'release-please-foo': '^1.0.0'},
          },
        },
      });
      const packageJson = new PackageLockJson({
        workspacePackage: 'release-please-root',
        updatePeerDependencies: false,
        versionsMap: new Map([
          ['release-please-root', new Version(1, 1, 0)],
          ['release-please-foo', new Version(2, 0, 0)],
        ]),
      });

      const updated = JSON.parse(packageJson.updateContent(oldContent));

      expect(
        updated.packages[''].devDependencies['release-please-foo']
      ).to.equal('^2.0.0');
      expect(
        updated.packages[''].peerDependencies['release-please-foo']
      ).to.equal('^1.0.0');
    });
  });
});
