<head>
    <meta charset="UTF-8" />
    <title>Counter Demo</title>
    <link href="../app.css" rel="stylesheet" />
</head>

<body class="bg-linear-to-br from-blue-50 to-indigo-100 min-h-screen p-8">
    <back></back>
    <div class="max-w-md mx-auto mb-5">
    <section class="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        <bnr txt="States"></bnr>

        <btn txt="Set to one" cls="mb-4 ct-btn ct-btn-inc" clk="setSome('{some: \'one\'}')"></btn>
        <state of="some" val="{ some: 'thing'}"></state>
        
        <span class="ct-btn-group">
            <btn cls="ct-btn ct-btn-inc" clk="setCounter(getCounter() + 2)" child='
                Add 2 to Counter: 
                [<state of="counter" val="1"></state>]'
            </btn>
        </span>

        <div class="ct-card mt-5 mb-5 bg-linear-to-br from-slate-50 to-cyan-100">
            <h2 class="ct-title">Counter</h2>
            <p class="ct-value">
              <state of="count"></state>
            </p>
            <div class="ct-btn-group">
                    <btn cls="ct-btn ct-btn-dec"
                        clk="setCount(getCount() - 1)" child="-"></btn>
                    <btn cls="ct-btn ct-btn-inc"
                        clk="setCount(getCount() + 1)" child="+"></btn>
                    <btn cls="ct-btn ct-btn-reset"
                        clk="setCount(0)" child="Reset"></btn>
            </div>
        </div>
    </section>
    </div>

</body>

<init></init>
<script type="module">
    import { state, btn } from '../../short.js';
    import { back, bnr } from '../app.js';

    return { };

</script>
