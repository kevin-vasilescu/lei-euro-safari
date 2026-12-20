.PHONY: test e2e lint icons snapshot docs demo xcode open team zip manifest

test:
	node --test tests/unit
	python3 tools/cross_check.py

e2e:
	npx playwright test

lint:
	node tools/lint.mjs

icons:
	node tools/make_icons.mjs

snapshot:
	node tools/update_snapshot.mjs

docs:
	node tools/gen_vector_docs.mjs

demo:
	node tools/build_demo.mjs

manifest:
	node tools/check_manifest.mjs

xcode:
	xcrun safari-web-extension-converter extension --project-location macos --app-name "Lei Euro" --bundle-identifier $(BUNDLE_ID) --macos-only --no-open --no-prompt

open:
	open macos/Lei\ Euro/Lei\ Euro.xcodeproj

team:
	@test -n "$(TEAM)" || (echo "usage: make team TEAM=ABCDE12345" && exit 1)
	printf 'DEVELOPMENT_TEAM = $(TEAM)\n' > macos/Local.xcconfig

zip:
	cd extension && zip -r ../lei-euro-extension-$$(node -p "require('../package.json').version").zip . -x '.*'
