# Contributing

1. Fork and create a branch.
2. Run `node --test tests/unit`, `node tools/lint.mjs` and `python3 tools/cross_check.py` before opening a pull request.
3. Add a vector to `tests/vectors/` for every parsing or formatting change, with the expected value worked out by hand, then run `make docs`.
4. Do not use `innerHTML`, `eval` or other forbidden APIs in `extension/`; the lint fails on them.
5. Use Conventional Commit messages.
