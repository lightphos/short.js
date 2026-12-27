import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { alert, btn, chk, empty, fld, inp, loading, pwd, rad, sel, txta, usr } from '../short.js';

const projectRoot = process.cwd();

describe('form helpers', () => {
    it('accepts rich children while keeping txt as an alias', () => {
        const document = new JSDOM(
            btn({ children: 'Add <span>2</span>', cls: 'action' }) +
            btn({ txt: 'Save' })
        ).window.document;

        expect(document.querySelector('button.action').innerHTML).toBe('Add <span>2</span>');
        expect(document.querySelectorAll('button')[1].textContent).toBe('Save');
    });

    it('preserves the original short input option names', () => {
        const document = new JSDOM(inp({
            lbl: 'Email',
            ph: 'you@example.com',
            ty: 'email',
            cls: 'input-class',
        })).window.document;
        const input = document.querySelector('input');

        expect(document.querySelector('label').textContent).toBe('Email');
        expect(input.type).toBe('email');
        expect(input.placeholder).toBe('you@example.com');
        expect(input.className).toBe('input-class');
    });

    it('renders built-in username and password fields', () => {
        const document = new JSDOM(
            usr({ username: 'Username', required: true }) +
            pwd({ password: 'Password', placeholder: 'Choose a password' })
        ).window.document;
        const username = document.querySelector('input[name="username"]');
        const password = document.querySelector('input[name="password"]');

        expect(username.type).toBe('text');
        expect(username.required).toBe(true);
        expect(username.closest('div').querySelector('label').textContent).toBe('Username');
        expect(password.type).toBe('password');
        expect(password.placeholder).toBe('Choose a password');
        expect(password.closest('div').querySelector('label').textContent).toBe('Password');
    });

    it('links labels, hints, and errors accessibly while escaping text', () => {
        const html = inp({
            id: 'email',
            name: 'email',
            label: 'Email & address',
            type: 'email',
            required: true,
            hint: 'Use <work> email.',
            error: 'Invalid "address".',
        });
        const document = new JSDOM(html).window.document;
        const input = document.querySelector('input');
        const label = document.querySelector('label');

        expect(label.htmlFor).toBe('email');
        expect(label.textContent).toBe('Email & address');
        expect(input.required).toBe(true);
        expect(input.getAttribute('aria-invalid')).toBe('true');
        expect(input.getAttribute('aria-describedby').split(' ')).toEqual([
            'email-hint',
            'email-error',
        ]);
        expect(document.getElementById('email-hint').textContent).toBe('Use <work> email.');
        expect(document.getElementById('email-error').textContent).toBe('Invalid "address".');
        expect(document.querySelector('script')).toBeNull();
    });

    it('renders textarea and select controls with values and selected options', () => {
        const textarea = new JSDOM(fld({
            as: 'textarea',
            name: 'message',
            label: 'Message',
            value: '<Hello>',
            rows: 4,
        })).window.document;
        expect(textarea.querySelector('textarea').value).toBe('<Hello>');
        expect(textarea.querySelector('textarea').rows).toBe(4);

        const select = new JSDOM(sel({
            name: 'role',
            label: 'Role',
            value: 'admin',
            options: [
                { value: 'user', label: 'User' },
                { value: 'admin', label: 'Administrator' },
            ],
        })).window.document;
        expect(select.querySelector('select').value).toBe('admin');
        expect(select.querySelector('option:checked').textContent).toBe('Administrator');
    });

    it('renders checkbox and radio labels with native checked state', () => {
        const document = new JSDOM(
            chk({ name: 'updates', label: 'Send updates', checked: true }) +
            rad({ name: 'plan', label: 'Basic plan', value: 'basic', checked: true })
        ).window.document;

        expect(document.querySelector('input[type="checkbox"]').checked).toBe(true);
        expect(document.querySelector('input[type="checkbox"]').closest('label').textContent).toBe('Send updates');
        expect(document.querySelector('input[type="radio"]').value).toBe('basic');
        expect(document.querySelector('input[type="radio"]').closest('label').textContent).toBe('Basic plan');
    });

    it('rejects unsupported field types and invalid select options', () => {
        expect(() => fld({ as: 'unknown' })).toThrow('Unsupported field control: unknown');
        expect(() => sel({ options: 'not-an-array' })).toThrow('sel options must be an array');
        expect(() => sel({ options: [{}] })).toThrow('sel option objects must have a value');
    });
});

describe('feedback helpers', () => {
    it('uses accessible status roles and escapes supplied text', () => {
        const document = new JSDOM([
            alert({ kind: 'error', txt: '<Invalid>' }),
            loading({ txt: 'Loading records...' }),
            empty({ title: 'No results', txt: 'Try again.' }),
        ].join('')).window.document;

        const alertElement = document.querySelector('.short-alert');
        expect(alertElement.getAttribute('role')).toBe('alert');
        expect(alertElement.textContent).toBe('<Invalid>');
        expect(alertElement.querySelector('invalid')).toBeNull();
        expect(document.querySelector('.short-loading').getAttribute('aria-busy')).toBe('true');
        expect(document.querySelector('.short-empty h2').textContent).toBe('No results');
    });
});

describe('REST example helper tags', () => {
    it('compiles accessible form controls and feedback tags', () => {
        const outDir = mkdtempSync(join(tmpdir(), 'short-helpers-'));
        try {
            execFileSync('node', ['compile/cmp.mjs', 'app/kit/rest/rest.st', '--out', outDir], {
                cwd: projectRoot,
                stdio: 'inherit',
            });

            const html = readFileSync(join(outDir, 'app', 'kit', 'rest', 'rest.html'), 'utf8');
            const document = new JSDOM(html).window.document;
            expect(document.querySelector('label[for="post-title"]').textContent).toBe('Title');
            expect(document.querySelector('input[name="title"]').required).toBe(true);
            expect(document.querySelector('input[name="title"]').hasAttribute('aria-describedby')).toBe(false);
            expect(document.querySelector('textarea[name="body"]').value).toBe('Hello from Short');
            expect(document.querySelector('#rest-status').getAttribute('role')).toBe('status');
        } finally {
            rmSync(outDir, { recursive: true, force: true });
        }
    });
});
