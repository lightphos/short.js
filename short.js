export function fix(content) {
    document.addEventListener('DOMContentLoaded', () => {
        var div = document.getElementById("short");
        if (!div) {
            var div = document.createElement('div');
            div.id = 'short';
        } else {
            console.log("As script")
            const short = document.querySelector('#short');
            short.parentNode.removeChild(short);    
        }
        if (content) {
          div.innerHTML = content;
        }
        document.body.appendChild(div);
    });
}

function createShortClass(cssUrl) {
    return class Short extends HTMLElement {
        constructor() {
            super();

            const shadow = this.attachShadow({ mode: 'open' });

            shadow.innerHTML = `
                <slot name="title">Default Title Here!!!</slot>
            `;

            if (!cssUrl) {
                return;
            }

            fetch(cssUrl)
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`Unable to load ${cssUrl}`);
                    }
                    return response.text();
                })
                .then(css => {
                    const style = document.createElement('style');
                    style.textContent = css;
                    shadow.prepend(style);
                })
                .catch(console.error);
        }

        render(content) {
            const slot = this.shadowRoot.querySelector('slot[name="title"]');
            slot.innerHTML = content;
        }
    };
}

/* shadow fix */
export function sfix(txt, cssUrl, elem  = 'short-app') {
    document.addEventListener('DOMContentLoaded', () => {
        const el = document.createElement(elem);
        el.id = elem;
        document.body.appendChild(el);

        if (!customElements.get(elem)) {
            customElements.define(elem, createShortClass(cssUrl));
        }

        el.render(txt)
    });
}

export function elem(id) {
    return document.getElementById(id);
}

export function listen(id, event, handler, options) {
    const element = elem(id);
    if (!element) {
        throw new Error(`Element not found: ${id}`);
    }
    element.addEventListener(event, (eventObject) => handler(eventObject, element), options);
    return element;
}

export function frmsub(id, handler, options = {}) {
    const {
        statusId,
        resultId,
        sending = 'Sending...',
        success = 'Request completed successfully.',
    } = options;
    const status = statusId ? elem(statusId) : null;
    const result = resultId ? elem(resultId) : null;

    return listen(id, 'submit', async (event, form) => {
        event.preventDefault();
        const submit = form.querySelector('button[type="submit"]');
        submit.disabled = true;
        if (status) status.textContent = sending;
        if (result) result.classList.add('hidden');

        try {
            const data = await handler(event, form);
            if (status) status.textContent = success;
            if (result) {
                result.textContent = JSON.stringify(data, null, 2);
                result.classList.remove('hidden');
            }
            return data;
        } catch (error) {
            if (status) status.textContent = 'Request failed: ' + error.message;
            throw error;
        } finally {
            submit.disabled = false;
        }
    });
}

export async function request(url, options = {}) {
    const { method = 'GET', body, headers = {}, ...fetchOptions } = options;
    const requestHeaders = new Headers(headers);
    let requestBody = body;

    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const isUrlEncoded = typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams;
    const isBlob = typeof Blob !== 'undefined' && body instanceof Blob;
    if (body !== undefined && body !== null && typeof body !== 'string' && !isFormData && !isUrlEncoded && !isBlob) {
        requestBody = JSON.stringify(body);
        if (!requestHeaders.has('Content-Type')) {
            requestHeaders.set('Content-Type', 'application/json');
        }
    }

    const response = await fetch(url, {
        ...fetchOptions,
        method,
        headers: requestHeaders,
        body: requestBody,
    });
    const contentType = response.headers.get('content-type') || '';
    const responseText = await response.text();
    const data = contentType.includes('application/json')
        ? (responseText ? JSON.parse(responseText) : null)
        : responseText;

    if (!response.ok) {
        const error = new Error(`Request failed with status ${response.status}`);
        error.status = response.status;
        error.statusText = response.statusText;
        error.data = data;
        throw error;
    }

    return data;
}

export const api = {
    request,
    get: (url, options = {}) => request(url, { ...options, method: 'GET' }),
    post: (url, body, options = {}) => request(url, { ...options, method: 'POST', body }),
    put: (url, body, options = {}) => request(url, { ...options, method: 'PUT', body }),
    patch: (url, body, options = {}) => request(url, { ...options, method: 'PATCH', body }),
    del: (url, options = {}) => request(url, { ...options, method: 'DELETE' }),
    delete: (url, options = {}) => request(url, { ...options, method: 'DELETE' }),
};

/* ─────────────────────────────────────────────────────────────
   tgl(key, elements)
   Reactive show/hide toggle.

   Given a map of element ids → visibility (true = visible, false = hidden),
   sets up a reactive boolean property on window and an init script that
   syncs each element's 'hidden' class to the current value.

   Returns:
     init    — <script> block to embed in the template
     show(id) — inline onclick expression to show element `id`
     hide(id) — inline onclick expression to hide element `id`
     toggle(id) — inline onclick expression to flip element `id`
   ───────────────────────────────────────────────────────────── */
export function tgl(elements) {
    const id = Math.random().toString(36).slice(2, 8);
    const prop = `__tgl:${id}`;
    const keys = Object.keys(elements);
    const initialValue = Object.values(elements).includes(false) ? false : true;

    const init = `<script>
(function() {
    var _val = ${JSON.stringify(initialValue)};
    var _els = ${JSON.stringify(elements)};
    function _sync(v) {
        Object.keys(_els).forEach(function(k) {
            var el = document.getElementById(k);
            if (!el) return;
            if (v === _els[k]) el.classList.remove('hidden');
            else el.classList.add('hidden');
        });
    }
    Object.defineProperty(window, '${prop}', {
        get: function() { return _val; },
        set: function(v) { _val = v; _sync(v); }
    });
    _sync(_val);
})();
<\/script>`;

    function expr(id, val) {
        return `window['${prop}'] = ${JSON.stringify(val)}; return false;`;
    }

    const toggle = (id) => `window['${prop}'] = !window['${prop}']; return false;`;
    const controller = (id) => toggle(id);

    return Object.assign(controller, {
        init,
        show: (id) => expr(id, true),
        hide: (id) => expr(id, false),
        toggle,
    });
}

/* Helpers */

export function lnk({ ref, txt, cls }) {
    return `<a href="${ref}"${cls ? ` class="${cls}"` : ''}>${txt}</a>`;
}

export function btn({ txt = null, child = txt, children = child, cls = null, clk = null }) {
    return (
        `<button type="submit" onClick="${clk || ''}"${cls ? ` class="${cls}"` : ''}>${children ?? ''}</button>`
    );
}

export function cmp({ txt = null, cls = null}) {
    return (
        `<div${cls ? ` class="${cls}"` : ''}>${txt}</div>`
    );
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    })[character]);
}

function htmlAttr(name, value) {
    return value === null || typeof value === 'undefined' || value === false
        ? ''
        : ` ${name}="${escapeHtml(value)}"`;
}

function boolAttr(name, value) {
    return value === true || value === '' || value === 1 || value === 'true'
        ? ` ${name}`
        : '';
}

function hasText(value) {
    return value !== null && typeof value !== 'undefined' && value !== '';
}

let fieldIdSequence = 0;

function controlClass(options) {
    return options.cls ?? options.className ?? options.class;
}

function fieldControl(options, renderControl, choice = false) {
    const label = options.label ?? options.lbl;
    const hint = options.hint;
    const error = options.error;
    const hasLabel = hasText(label);
    const hasHint = hasText(hint);
    const hasError = hasText(error);
    const fieldClass = options.fieldcls ?? options.fieldClass;
    const needsWrapper = hasLabel || hasHint || hasError || hasText(fieldClass);
    const id = options.id ?? (needsWrapper ? `short-field-${++fieldIdSequence}` : undefined);
    const describedBy = [
        options['aria-describedby'],
        hasHint ? `${id}-hint` : null,
        hasError ? `${id}-error` : null,
    ].filter(Boolean).join(' ');
    const control = renderControl({
        id,
        describedBy,
        invalid: hasError,
    });

    if (!needsWrapper) {
        return control;
    }

    const labelClass = options.lblcls ?? options.labelClass;
    const labelMarkup = hasLabel
        ? choice
            ? `<label${htmlAttr('class', labelClass)}>${control}<span>${escapeHtml(label)}</span></label>`
            : `<label${htmlAttr('for', id)}${htmlAttr('class', labelClass)}>${escapeHtml(label)}</label>`
        : '';
    const hintMarkup = hasHint
        ? `<p${htmlAttr('id', `${id}-hint`)}${htmlAttr('class', options.hintcls ?? 'short-hint')}>${escapeHtml(hint)}</p>`
        : '';
    const errorMarkup = hasError
        ? `<p${htmlAttr('id', `${id}-error`)}${htmlAttr('class', options.errorcls ?? 'short-error')} role="alert">${escapeHtml(error)}</p>`
        : '';

    const contentMarkup = choice ? labelMarkup : `${labelMarkup}${control}`;
    return `<div${htmlAttr('class', fieldClass)}>${contentMarkup}${hintMarkup}${errorMarkup}</div>`;
}

function controlAttributes(options, access = {}) {
    const describedBy = access.describedBy || options['aria-describedby'];
    const invalid = access.invalid || options.error;
    return {
        id: access.id ?? options.id,
        describedBy,
        invalid: invalid ? 'true' : options['aria-invalid'],
    };
}

function inputControl(options, access = {}) {
    const attrs = controlAttributes(options, access);
    const type = options.ty ?? options.type ?? 'text';
    const placeholder = options.ph ?? options.placeholder;
    return `<input${htmlAttr('id', attrs.id)}${htmlAttr('name', options.name)}${htmlAttr('type', type)}${htmlAttr('class', controlClass(options))}${htmlAttr('placeholder', placeholder)}${htmlAttr('value', options.value)}${htmlAttr('autocomplete', options.autocomplete)}${htmlAttr('min', options.min)}${htmlAttr('max', options.max)}${htmlAttr('step', options.step)}${htmlAttr('pattern', options.pattern)}${htmlAttr('aria-describedby', attrs.describedBy)}${htmlAttr('aria-invalid', attrs.invalid)}${boolAttr('required', options.required)}${boolAttr('disabled', options.disabled)}${boolAttr('readonly', options.readonly)} />`;
}

export function inp(options = {}) {
    return fieldControl(options, (access) => inputControl(options, access));
}

export function usr(options = {}) {
    return inp({
        ...options,
        lbl: options.label ?? options.username ?? 'Username',
        name: options.name ?? 'username',
        ty: options.ty ?? options.type ?? 'text',
        ph: options.ph ?? options.placeholder ?? 'username',
    });
}

export function pwd(options = {}) {
    return inp({
        ...options,
        lbl: options.label ?? options.password ?? 'Password',
        name: options.name ?? 'password',
        ty: 'password',
        ph: options.ph ?? options.placeholder ?? 'password',
    });
}

export function txta(options = {}) {
    return fieldControl(options, (access) => {
        const attrs = controlAttributes(options, access);
        const placeholder = options.ph ?? options.placeholder;
        const value = options.value ?? options.defaultValue ?? '';
        return `<textarea${htmlAttr('id', attrs.id)}${htmlAttr('name', options.name)}${htmlAttr('class', controlClass(options))}${htmlAttr('placeholder', placeholder)}${htmlAttr('rows', options.rows)}${htmlAttr('cols', options.cols)}${htmlAttr('aria-describedby', attrs.describedBy)}${htmlAttr('aria-invalid', attrs.invalid)}${boolAttr('required', options.required)}${boolAttr('disabled', options.disabled)}${boolAttr('readonly', options.readonly)}>${escapeHtml(value)}</textarea>`;
    });
}

export function sel(options = {}) {
    const selectOptions = options.options ?? [];
    if (!Array.isArray(selectOptions)) {
        throw new TypeError('sel options must be an array');
    }

    return fieldControl(options, (access) => {
        const attrs = controlAttributes(options, access);
        const selectedValue = options.value;
        const placeholder = options.ph ?? options.placeholder;
        const placeholderOption = hasText(placeholder)
            ? `<option value=""${boolAttr('disabled', options.required)}${boolAttr('selected', !hasText(selectedValue))}>${escapeHtml(placeholder)}</option>`
            : '';
        const optionMarkup = selectOptions.map((option) => {
            const isObject = typeof option === 'object' && option !== null && !Array.isArray(option);
            if (isObject && !Object.prototype.hasOwnProperty.call(option, 'value')) {
                throw new TypeError('sel option objects must have a value');
            }
            if (!isObject && !['string', 'number', 'boolean'].includes(typeof option)) {
                throw new TypeError('sel options must contain primitive values or option objects');
            }
            const item = isObject ? option : { value: option, label: option };
            const value = item.value ?? '';
            const label = item.label ?? value;
            const selected = typeof item.selected === 'undefined'
                ? String(value) === String(selectedValue)
                : item.selected;
            return `<option${htmlAttr('value', value)}${boolAttr('selected', selected)}${boolAttr('disabled', item.disabled)}>${escapeHtml(label)}</option>`;
        }).join('');

        return `<select${htmlAttr('id', attrs.id)}${htmlAttr('name', options.name)}${htmlAttr('class', controlClass(options))}${htmlAttr('aria-describedby', attrs.describedBy)}${htmlAttr('aria-invalid', attrs.invalid)}${boolAttr('required', options.required)}${boolAttr('disabled', options.disabled)}${boolAttr('multiple', options.multiple)}>${placeholderOption}${optionMarkup}</select>`;
    });
}

function choiceControl(type, options = {}) {
    return fieldControl(options, (access) => {
        const attrs = controlAttributes(options, access);
        return `<input${htmlAttr('id', attrs.id)}${htmlAttr('name', options.name)}${htmlAttr('type', type)}${htmlAttr('class', controlClass(options))}${htmlAttr('value', options.value ?? 'on')}${htmlAttr('aria-describedby', attrs.describedBy)}${htmlAttr('aria-invalid', attrs.invalid)}${boolAttr('checked', options.checked)}${boolAttr('required', options.required)}${boolAttr('disabled', options.disabled)} />`;
    }, true);
}

export function chk(options = {}) {
    return choiceControl('checkbox', options);
}

export function rad(options = {}) {
    return choiceControl('radio', options);
}

export function fld(options = {}) {
    const renderers = {
        input: inp,
        textarea: txta,
        select: sel,
        checkbox: chk,
        radio: rad,
    };
    const control = options.as ?? 'input';
    if (!Object.prototype.hasOwnProperty.call(renderers, control)) {
        throw new RangeError(`Unsupported field control: ${control}`);
    }
    return renderers[control](options);
}

export function alert(options = {}) {
    const kind = options.kind ?? 'info';
    const role = options.role ?? (kind === 'error' || kind === 'danger' ? 'alert' : 'status');
    const live = options.live ?? (role === 'alert' ? 'assertive' : 'polite');
    const text = options.txt ?? options.message ?? '';
    const classes = ['short-alert', `short-alert-${kind}`, options.cls].filter(Boolean).join(' ');
    return `<div${htmlAttr('id', options.id)}${htmlAttr('class', classes)}${htmlAttr('role', role)}${htmlAttr('aria-live', live)}>${escapeHtml(text)}</div>`;
}

export function loading(options = {}) {
    const text = options.txt ?? options.message ?? 'Loading...';
    const classes = ['short-loading', options.cls].filter(Boolean).join(' ');
    return `<span${htmlAttr('id', options.id)}${htmlAttr('class', classes)} role="status" aria-live="polite" aria-busy="true"><span class="short-loading-indicator" aria-hidden="true"></span>${escapeHtml(text)}</span>`;
}

export function empty(options = {}) {
    const title = options.title ?? '';
    const text = options.txt ?? options.message ?? 'Nothing to show yet.';
    const classes = ['short-empty', options.cls].filter(Boolean).join(' ');
    return `<section${htmlAttr('id', options.id)}${htmlAttr('class', classes)}>${hasText(title) ? `<h2>${escapeHtml(title)}</h2>` : ''}<p>${escapeHtml(text)}</p></section>`;
}

export function frm({ id, title, fields = [], postfield=null, cls = null, hdrcls = null, btncls = null, btntxt, btnclk, action = 'submitForm()', toggle = null }) {
    const fieldHtml = fields.join('\n');

    return `
        <form id="${id}" class="${cls}">
            <h2 class="${hdrcls}" >${title}</h2>
            ${fieldHtml}
            <button type="submit" onClick="${btnclk || 'submitForm()'}" class="${btncls}">${btntxt ||'Submit'}</button>
            ${postfield ?? ''}
            ${toggle ?? ''}
        </form>
    `;
}

/* ─────────────────────────────────────────────────────────────
   st(key | state, opts)

   Reactive state for short components.

   String form — shorthand for a reactive <span>:
     st('count')  →  <span data-st="count"></span>

   Object form — full component setup:
     const s = st({ count: 0, step: 1 });
     return `<p>${st('count')}</p>
       <button onclick="${s.set('count', +1)}">+</button>
       <button onclick="${s.set('count', -1)}">−</button>` + s.init();

   s.set(key, delta) generates an inline expression that mutates a
   reactive property by the given delta (e.g. +1 → "+= 1", -2 → "-= 2",
   or any plain number → "= N").

   opts.elAttr: the data attribute to use (default: "data-st")
   ───────────────────────────────────────────────────────────── */
export function st(key, opts = {}) {
    if (typeof key === 'string') {
        const { elAttr = 'data-st' } = opts;
        return `<span ${elAttr}="${key}"></span>`;
    }

    const { elAttr = 'data-st', scoped = false } = opts;
    const state = key;
    const id = Math.random().toString(36).slice(2, 8);
    const keys = Object.keys(state);
    const marker = k => scoped ? `${id}:${k}` : k;

    const bindings = keys.map(k => {
        const fullKey = `st:${id}:${k}`;
        return `"${k}": Object.defineProperty(window, '${fullKey}', {
            get: function() { return _s['${k}']; },
            set: function(v) {
                _s['${k}'] = v;
                document.querySelectorAll('[${elAttr}="${marker(k)}"]').forEach(function(el) {
                    el.textContent = v;
                });
            }
        })`;
    }).join(',\n        ');

    const init = () => `<script>
(function() {
    var _s = ${JSON.stringify(state)};
    var _sel = '[${elAttr}]';
    var _scope = '${scoped ? id + ':' : ''}';
    var _id = '${id}';
    var _api = {
        get: function(k) { return _s[k]; },
        set: function(k, v) {
            _s[k] = v;
            document.querySelectorAll('[${elAttr}="' + _scope + k + '"]').forEach(function(el) {
                el.textContent = v;
            });
        }
    };
    var _bindings = {
        ${bindings}
    };
    Object.keys(_s).forEach(function(k) {
        var name = k.charAt(0).toUpperCase() + k.slice(1);
        _api['get' + name] = function() { return _api.get(k); };
        _api['set' + name] = function(v) { _api.set(k, v); };
    });
    window['st:' + _id] = _api;
    Object.keys(_s).forEach(function(k) {
        var attr = _sel.replace('[', '').replace(']', '');
        document.querySelectorAll('[' + attr + '="' + _scope + k + '"]').forEach(function(el) {
            el.textContent = _s[k];
        });
    });
})();
<\/script>`;

    const html = keys.map(k => state[k]).join('');

    function set(k, delta) {
        const prop = `window['st:${id}:${k}']`;
        if (typeof delta === 'number' && Number.isFinite(delta)) {
            if (delta > 0) return `${prop} += ${delta}`;
            if (delta < 0) return `${prop} -= ${Math.abs(delta)}`;
            return `${prop} = 0`;
        }
        return `${prop} = ${JSON.stringify(delta)}`;
    }

    function val(k) {
        return `<span ${elAttr}="${marker(k)}">${state[k]}</span>`;
    }

    function raw(k) {
        return state[k];
    }

    function bind(key) {
        if (Array.isArray(key)) {
            const result = {};
            key.forEach(k => {
                const getState = () => state[k];
                const setter = (delta) => set(k, delta);
                result[k] = [
                    getState,
                    (arg) => {
                        if (typeof arg === 'function') return setter(arg(getState()));
                        return setter(arg);
                    }
                ];
            });
            return result;
        }

        const getState = () => state[key];
        const setter = (delta) => set(key, delta);
        return [getState, (arg) => {
            if (typeof arg === 'function') return setter(arg(getState()));
            return setter(arg);
        }];
    }

    return { html, init, id, keys, state, set, raw, val, bind };
}

st.define = define;

export function define(state, bindKeys = Object.keys(state), opts = {}) {
    const s = st(state, opts);
    const bound = s.bind(bindKeys);
    const result = {
        init: s.init(),
        id: s.id,
        keys: s.keys,
        state: s.state,
        set: s.set,
        raw: s.raw,
        val: s.val,
        bind: s.bind,
    };

    bindKeys.forEach(k => {
        const [get, set] = bound[k];
        result[`get${capitalize(k)}`] = get;
        result[`set${capitalize(k)}`] = set;
    });

    return result;
}

function capitalize(s) { return s[0].toUpperCase() + s.slice(1); }

var stateObj = new Map();

export function state({ of, val = 0 }) {
    const initialValue = typeof val === 'string' && val.trim() !== '' && Number.isFinite(Number(val))
        ? Number(val)
        : val;
    const state = { [of]: initialValue };
    const accessors = define(state, [of], { scoped: true });
    const { init, id, raw, set } = accessors;
    const get = accessors[`get${capitalize(of)}`];
    const update = accessors[`set${capitalize(of)}`];
    const namedInit = init.replace(
        '</script>',
        `window['st:${of}'] = window['st:${id}'];
window['get${capitalize(of)}'] = window['st:${id}']['get${capitalize(of)}'];
window['set${capitalize(of)}'] = window['st:${id}']['set${capitalize(of)}'];
</script>`
    );
    stateObj.set(of, { id, val, raw, set, get, update });
    return `<span data-st="${id}:${of}"></span>${namedInit}`;
}

export function gets(value) {
    const of = typeof value === 'string' ? value : value.of;
    if (typeof value === 'string') {
        return `window['st:${of}'].get${capitalize(of)}()`;
    }
    const { raw } = stateObj.get(of);
    return raw(of);
}

export function upds(of, to) {
    const value = typeof to === 'string' && to.startsWith('window[')
        ? `(${to})`
        : JSON.stringify(to);
    return `window['st:${of}'].set${capitalize(of)}(${value})`;
}

