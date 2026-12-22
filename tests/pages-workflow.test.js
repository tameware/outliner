import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const workflowPath = join(root, '.github/workflows/pages.yml');

describe('GitHub Pages workflow', () => {
  it('exists', () => {
    assert.ok(existsSync(workflowPath), 'expected .github/workflows/pages.yml');
  });

  it('deploys main', () => {
    const yml = readFileSync(workflowPath, 'utf8');
    assert.match(yml, /push:\s*\n\s*branches:\s*\[\s*main\s*\]/);
  });

  it('runs npm run build before uploading the Pages artifact', () => {
    const yml = readFileSync(workflowPath, 'utf8');
    const build = yml.indexOf('npm run build');
    const upload = yml.indexOf('actions/upload-pages-artifact');
    const deploy = yml.indexOf('actions/deploy-pages');
    assert.ok(build >= 0, 'expected npm run build step');
    assert.ok(upload > build, 'artifact must be uploaded after the build');
    assert.ok(deploy > upload, 'deploy must follow the artifact upload');
  });

  it('grants the permissions deploy-pages needs', () => {
    const yml = readFileSync(workflowPath, 'utf8');
    assert.match(yml, /pages:\s*write/);
    assert.match(yml, /id-token:\s*write/);
  });
});
