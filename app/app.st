<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>App Kit</title>
    <style src="./app.css"></style>
</head>

<body class="bg-gradient-to-br from-indigo-100 to-purple-100 min-h-screen">
    <div id="short" class="max-w-2xl mx-auto p-8">
       <h1 class="text-4xl font-bold text-gray-800 mb-8 text-center">App Kit</h1>

       <bnr txt="Welcome to the App Kit!"></bnr>

       <div class="flex flex-col gap-6">
         <cmp txt="Component 1" cls="px-4 py-2 bg-white rounded-lg shadow-md border border-gray-100"></cmp>
         <cmp txt="Component 2" cls="px-4 py-2 bg-white rounded-lg shadow-md border border-gray-100"></cmp>

         <btn txt="Click" clk="alert('clicked')" cls="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"></btn>
         <cmp txt="some text" cls="font-semibold px-4 py-2 bg-emerald-100 text-emerald-800 rounded-lg border border-emerald-200 shadow-sm"></cmp>
         <cmp txt="some more text" cls="font-semibold px-4 py-2 bg-amber-100 text-amber-800 rounded-lg border border-amber-200 shadow-sm"></cmp>
       </div>

       <nav class="mt-10 flex gap-4 justify-center">
           <a href="./kit/user.html" class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">User</a>
           <a href="./kit/form.html" class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition">Form</a>
           <a href="./kit/states.html" class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition">States</a>
           <a href="./kit/toggle.html" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">Toggle</a>
           <a href="./kit/route/home.html" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">Menu/Nav</a>
           <a href="./kit/rest/rest.html" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">Rest API</a>
       </nav>       
    </div>
</body>

</html>

<script type="module">
    import { cmp, btn } from '../short.js';
    import { bnr } from './app.js';
    return {
        bnr
    };
</script>
