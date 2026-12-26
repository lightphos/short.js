.PHONY: cmp test

all:
	bunx http-server .short/app -p 3000 --cors -c-1

test:
	bun run test

twi:
	bun add tailwindcss @tailwindcss/cli jsdom

tw:
	bunx @tailwindcss/cli -i ./style-i.css -o ./style-o.css --watch

cmp.%:
	bun run build:st -- $*.st

dev:
	bun run dev