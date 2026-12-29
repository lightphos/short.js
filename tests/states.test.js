import { describe, it, expect } from 'vitest';
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';

const projectRoot = join(process.cwd());

describe('states.st compiler output', () => {
  it('compiles and exposes reactive state helpers', () => {
    const outDir = mkdtempSync(join(tmpdir(), 'short-states-'));
    execFileSync('node', ['compile/cmp.mjs', 'app/kit/states.st', '--out', outDir], {
      cwd: projectRoot,
      stdio: 'inherit',
    });

    const html = readFileSync(join(outDir, 'app', 'kit', 'states.html'), 'utf8');
    const dom = new JSDOM(html, { runScripts: 'outside-only' });
    for (const script of dom.window.document.scripts) {
      if (script.textContent) dom.window.eval(script.textContent);
    }
    for (const element of dom.window.document.querySelectorAll('[onclick]')) {
      const handler = element.getAttribute('onclick');
      element.onclick = dom.window.eval(`(function(event) { ${handler} })`);
    }
    const { window } = dom;

    expect(typeof window.getCount).toBe('function');
    expect(typeof window.setCount).toBe('function');
    expect(typeof window.getCounter).toBe('function');
    expect(typeof window.setCounter).toBe('function');
    expect(typeof window.getSome).toBe('function');
    expect(typeof window.setSome).toBe('function');

    expect(window.getCount()).toBe(0);
    expect(window.getCounter()).toBe(1);
    expect(window.getSome()).toBe("{ some: 'thing'}");

    const setSomeButton = [...window.document.querySelectorAll('button.ct-btn-inc')].find(
      (button) => button.textContent.includes('Set to one')
    );
    const incButton = [...window.document.querySelectorAll('button.ct-btn-inc')].find(
      (button) => button.textContent.includes('+') && !button.textContent.includes('Add 2')
    );
    const addTwoButton = [...window.document.querySelectorAll('button.ct-btn-inc')].find(
      (button) => button.textContent.includes('Add 2')
    );
    const resetButton = [...window.document.querySelectorAll('button.ct-btn-reset')][0];

    expect(setSomeButton).toBeTruthy();
    expect(incButton).toBeTruthy();
    expect(addTwoButton).toBeTruthy();
    expect(resetButton).toBeTruthy();

    setSomeButton.click();
    expect(window.getSome()).toBe("{some: 'one'}");

    incButton.click();
    expect(window.getCount()).toBe(1);

    setTimeout(() => {
      // no-op for deterministic JS event ordering in JSDOM
    });

    addTwoButton.click();
    expect(window.getCounter()).toBe(3);

    resetButton.click();
    expect(window.getCount()).toBe(0);
  });
});
