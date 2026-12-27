<html>
<head>
	<meta charset="UTF-8" />
	<title>REST API Example</title>
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<link href="../../app.css" rel="stylesheet" />
</head>

<body class="bg-linear-to-br from-slate-50 to-cyan-100 min-h-screen p-8">
    <back></back>
    <div class="max-w-md mx-auto mb-5">
		<section class="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
			<p class="text-sm font-semibold uppercase tracking-wide text-cyan-700">REST API</p>
			<h1 class="text-3xl font-bold text-slate-900 mt-2">Create a post</h1>
			<p class="text-slate-600 mt-2">Send JSON to a REST endpoint.</p>

			<form id="rest-form" class="space-y-5 mt-6">
				<fld as="input" id="post-title" name="title" type="text" label="Title"
					value="A post from Short.js" required="true"
					lblcls="block text-sm font-medium text-slate-700 mb-1"
					cls="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"></fld>
				<fld as="textarea" id="post-body" name="body" label="Body" value="Hello from Short"
					rows="5" required="true"
					lblcls="block text-sm font-medium text-slate-700 mb-1"
					cls="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"></fld>
				<button type="submit"
					class="w-full bg-cyan-700 hover:bg-cyan-800 text-white font-semibold py-3 px-4 rounded-lg transition">
					Send POST request
				</button>
			</form>
			<alert id="rest-status" kind="info" cls="mt-5 text-sm text-slate-600"></alert>
			<pre id="rest-result" class="mt-3 hidden overflow-auto rounded-lg bg-slate-900 p-4 text-xs text-cyan-100"></pre>
		</section>
		<call send="Posting..."/>
	</div>
</body>
</html>
<script type="module">
	import { back } from '../../app.js';
	import { alert, fld } from '../../../short.js';

	function call({ send }) {
		return `
			<script type="module">
				import { api, frmsub } from '/short.js';

				frmsub('rest-form', (event, form) => api.post('https://jsonplaceholder.typicode.com/posts', {
							title: form.elements.title.value,
							body: form.elements.body.value,
							userId: 1,
				}), {
					statusId: 'rest-status',
					resultId: 'rest-result',
					sending: ${JSON.stringify(send)},
					success: 'Post created successfully.',
				});
			<\/script>
		`;
	}

	return { alert, call, fld };
</script>
