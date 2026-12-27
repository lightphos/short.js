
<html>

<head>
    <meta charset="UTF-8" />
    <title>Menu Example</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link href="../../app.css" rel="stylesheet" />
</head>


<body class="bg-linear-to-br from-blue-50 to-indigo-100 min-h-screen p-8">
    <back></back>
    <div class="max-w-md mx-auto mb-5">
    <section class="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
    <menu selected="services"></menu>

    <bnr txt="Services" cls="py-4 text-2xl font-bold text-center text-gray-800"></bnr>
    </section>
    </div>

</body>

<script type="module">
    import { menu } from './route.js';
    import { back, bnr } from '../../app.js';

    return { };
</script>
</html>