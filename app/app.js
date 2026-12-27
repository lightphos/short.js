
export function back() {
    return `
        <div class="max-w-md mx-auto mb-6">
            <a href="/index.html" class="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition">
                <span class="text-xl">←</span>
                <span class="font-medium">Back</span>
            </a>
        </div>
    `;
}

export function bnr({txt}) {
    return `
       <h2 class="px-4 py-4 bg-indigo-100 text-indigo-800 text-4l font-bold text-gray-700 mb-8 text-center">
        ${txt}
       </h2>
    `;
}