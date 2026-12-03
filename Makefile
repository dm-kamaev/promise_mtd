publish:
	npm publish --access public

typecheck:
	npx tsc --noEmit

test_types:
	npx tsc --noEmit -p tsconfig.type-tests.json

test:
	npx jest --coverage

make_badge: test
	npx coverage-badges;

ci: typecheck test_types test

.PHONY: publish typecheck test_types test make_badge ci
