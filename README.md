# Short

Short is a lightweight JavaScript library for building modular HTML components, a compiler for `.st` templates, and a small CLI for serving short apps.

https://github.com/lightphos/short.js


## Why use Short

Short keeps web UI composition simple:

- build reusable HTML snippets as plain JavaScript functions
- keep templates readable with `.st` files and component-style exports
- serve a short app locally without a heavy framework
- use a minimal, DOM-first toolkit that ships as ES modules

It is a good fit for tiny app shells, prototype UIs, component experiments, and lightweight static-site workflows.

## Feature Summary

- **Component helpers** for DOM-first UI building
- **Accessible form and feedback helpers** for common controls and status states
- **Compiler for `.st` files** into static HTML
- **CLI runner for `.short` apps** with a local dev server
- **Reactive helpers** for toggles, state and routes
- **ES module exports** for browser-side usage
- **Tailwind-friendly styling** for app templates
- **REST API helper** with JSON request and response handling

## Install

### From npm registry (current in beta)

```bash
bun add @reuelworks/short@beta
```

## Publish a new version

You need npm registry access to the `@reuelworks` scope. Bun uses npm's
registry authentication; sign in with `npm login` if needed and verify access
with:

```bash
bun pm whoami
```

Start from a clean working tree, run the tests, and bump the package version.
`bun pm version` updates `package.json`, then creates a version commit and Git
tag:

```bash
bun run test
bun pm version 1.0.0-beta.7
```

Publish a beta release to the `beta` tag (the package's configured default):

```bash
bun publish
```

For a stable release, use the appropriate version bump and explicitly publish
to npm's `latest` tag:

```bash
bun pm version patch # or minor / major
bun publish --tag latest
```

The `prepack` script runs the tests automatically during publishing as a final
check. Once publishing succeeds, push the version commit and tag:

```bash
git push
git push --tags
```


## Run a Short app

For local development in this repository, install dependencies with `bun install`;
`bun.lock` is the committed lockfile.

### Development
Assuming the st files are in app directory:
 
With bun (https://bun.com/)

```bash
bunx short --root app --port 3001
```

### Build distribution

```bash
bunx short app --root . --out ./dist
```


## Quick example

`form.st`

```html
<html>
<body>
  <form>
    <inp lbl='Username' ph='Enter username' ty='email' cls='frm-inp mb-5'></inp>
    <inp lbl='Password' ph='Enter password' ty='password' cls='frm-inp mb-5'></inp>
    <btn txt="Submit" cls="frm-btn" clk="submitForm()"></btn>
  </form>
</body>
<script type="module">
    import { inp, btn } from '@reuelworks/short';
    return { inp };
</script>
</html>
```

This pattern lets you assemble UI sections directly from helper functions and compose them with `.st` templates when you want a more structured and reusable build flow.

## Template syntax (`.st`)

Create a `.st` file with HTML and a module script:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <title>My App</title>
    <style src="./app.css"></style>
  </head>
  <body>
    <div id="short">
      <h1>Welcome</h1>
      <cmp v="Hello"></cmp>
      <inp lbl='Name' ph='Enter name' ty='email' cls='mb-5'></inp>
      <btn txt="Submit" cls="frm-btn" clk="submitForm()"></btn>
    </div>
  </body>

  <script type="module">
    import { inp, btn } from '@reuelworks/short';
    function cmp({ v }) {
      return `<div>${v}</div>`;
    }

    return { cmp, btn };
  </script>
</html>
```

### Detailed features

- Import shared utilities with normal ES modules
- Return a component map from the script
- Use helper functions from `short`

Example:

```html
<script type="module">
  import { inp, btn } from '@reuelworks/short';

  function usr() {
    return `<p>${inp({ lbl: 'Name', ph: 'Enter name' })}</p>`;
  }

  function sub() {
    return btn({ txt: 'Submit', cls: 'btn-primary' });
  }

  return { usr, sub };
</script>
```

## Helper utilities

The library exposes helpers that are passed to components as `sh`.

### Form controls

`inp` keeps its short-form aliases (`lbl`, `ph`, `ty`, `cls`) and also accepts
standard names such as `label`, `placeholder`, and `type`. Controls accept
`id`, `name`, `value`, `required`, `disabled`, and `autocomplete` where
applicable. When a label, hint, or error is supplied, Short renders an
associated label and connects hint/error text with `aria-describedby`.

```javascript
inp({
  label: 'Email',
  name: 'email',
  type: 'email',
  placeholder: 'you@example.com',
  required: true,
  hint: 'Use your work email address.',
  cls: 'w-full',
})
```

For `.st` templates, `fld` chooses a control with `as`; the short control tags
are also available directly:

```html
<script type="module">
  import { chk, fld, rad } from '@reuelworks/short';
  const roleOptions = [
    { value: 'user', label: 'User' },
    { value: 'admin', label: 'Admin' },
  ];
  return { chk, fld, rad, roleOptions };
</script>

<fld as="input" id="email" name="email" type="email" label="Email"
     required="true" hint="Use your work email address."></fld>
<fld as="textarea" id="message" name="message" label="Message" rows="5"></fld>
<fld as="select" id="role" name="role" label="Role"
     options="${roleOptions}"></fld>
<chk name="updates" label="Send me updates" value="yes"></chk>
<rad name="plan" label="Basic plan" value="basic"></rad>
```

Available controls are `inp`/`<inp>`, `txta`/`<txta>`, `sel`/`<sel>`,
`chk`/`<chk>`, and `rad`/`<rad>`. `fld` accepts `as="input"`, `"textarea"`,
`"select"`, `"checkbox"`, or `"radio"` and shares their options. For select
controls, `options` is an array of values or `{ value, label, disabled }`
objects.

### Feedback tags

`alert` uses `role="status"` for informational messages and `role="alert"` for
`kind="error"` or `kind="danger"`. `loading` announces progress, and `empty`
provides a standard empty-state section. All accept `cls` to add styling classes.

```html
<script type="module">
  import { alert, empty, loading } from '@reuelworks/short';
  return { alert, empty, loading };
</script>

<alert kind="error" txt="Please check the highlighted fields."></alert>
<loading txt="Loading results..."></loading>
<empty title="No results" txt="Try changing your search."></empty>
```

### `btn({ txt, child, children, cls, clk })`
Button short form. `txt` remains supported; use `child` or `children` when the button label
contains HTML or output from another helper.
```javascript
import { btn, state } from '@reuelworks/short';

btn({ txt: 'Submit', clk: 'handleClick()', cls: 'bg-blue-600' })

const counter = state({ of: 'counter', val: 3 });
btn({
  children: `Add 2 [${counter}]`,
  clk: 'setCounter(getCounter() + 2)',
  cls: 'ct-btn ct-btn-inc',
})
```

### `lnk({ ref, txt, cls })`
Link (anchor) short form.
```javascript
lnk({ ref: '/page', txt: 'Go to Page', cls: 'text-blue-600' })
```

### `tgl(elements)`

Creates a reactive visibility map for elements, with helper methods to show, hide and toggle them.

```javascript
import { btn, tgl } from '@reuelworks/short';

const t = tgl({ hello: true, goodbye: false });
return `
  ${btn({ txt: 'Show', clk: t.show('hello') })}
  ${btn({ txt: 'Hide', clk: t.hide('goodbye') })}
  ${t.init}
`;
```

`btn` renders `type="submit"` by default, so place these controls outside a form
unless submitting the form is intended.

### `frm({ id, title, fields, postfield, cls, hdrcls, btncls, btntxt, btnclk, action, toggle })`

Builds a form fragment from an array of field strings. The optional `postfield` and
`toggle` content is rendered after the submit button; `null` values render as empty
strings.

```javascript
import { frm, pwd, usr } from '@reuelworks/short';

frm({
  id: 'signup-form',
  title: 'Create account',
  cls: 'space-y-4',
  hdrcls: 'font-bold',
  btncls: 'btn-primary',
  btntxt: 'Create account',
  btnclk: 'submitForm()',
  fields: [
    usr({ username: 'Username', required: true }),
    pwd({ password: 'Password', required: true })
  ],
  postfield: '<p class="text-sm">Already have an account?</p>'
})
```

### `usr({ username, ...options })` and `pwd({ password, ...options })`

Short forms for username and password fields. `username` and `password` set
their labels; `name` defaults to `username` or `password`. Both accept the
common field options supported by `inp`, including `id`, `required`,
`placeholder`, `hint`, `error`, and `cls`. `pwd` always renders a password
input.

In `.st` templates, import and return the helpers to use them as tags:

```html
<script type="module">
  import { pwd, usr } from '@reuelworks/short';
  return { pwd, usr };
</script>

<usr username="Username" required="true"></usr>
<pwd password="Password" required="true"></pwd>
```

### `frmsub(id, handler, options)`

Handles the common form submission lifecycle: prevents the default submit,
disables the submit button, updates status text, renders a JSON result, and
restores the button after the request completes.

```javascript
import { api, frmsub } from '@reuelworks/short';

frmsub('rest-form', (event, form) => api.post('/api/users', {
  name: form.elements.name.value,
}), {
  statusId: 'rest-status',
  resultId: 'rest-result',
  sending: 'Sending user...',
  success: 'User created successfully.',
});
```

The `handler` receives the submit event and form element. Its returned value is
serialized into `resultId`. If the request fails, `frmsub` writes the error to
`statusId` and rethrows it.

### `api`

Use the REST helper for JSON APIs. `post`, `put`, and `patch` serialize plain
JavaScript values as JSON. Responses are parsed from JSON when the server sets
an `application/json` content type; other responses are returned as text.

```javascript
import { api } from '@reuelworks/short';

const user = await api.post('/api/users', { name: 'Ada' });
const users = await api.get('/api/users');
await api.put(`/api/users/${user.id}`, { name: 'Ada Lovelace' });
await api.delete(`/api/users/${user.id}`);
```

HTTP errors reject with an error containing `status`, `statusText`, and parsed
response `data` fields. Pass fetch options such as `headers`, `credentials`,
or `signal` as the final argument to any method.

## Project layout

```text
├── short.js             # Main library
├── short-api.js         # Exposed helper API
├── cli.mjs              # CLI entry for .short apps
├── compile/
│   ├── cmp.mjs          # Compiler for `.st` templates
│   └── copy-assets.mjs
├── app/                 # Example app assets
├── tests/               # Vitest checks
├── package.json
├── README.md
└── LICENSE
```

## License

MIT
