# Installing in Safari

This guide was not exercised in real Safari by the author's tooling.

1. Generate the Xcode project on a Mac: `make xcode BUNDLE_ID=io.github.<you>.leieuro`, or download the `generated-xcode-project` artifact from the CI `xcode` job.
2. Open the project in Xcode and choose your Team for both targets under Signing & Capabilities, then Run. Alternatively use Safari > Develop > Allow Unsigned Extensions, which resets when Safari quits.
3. In Safari > Settings > Extensions, enable Lei Euro and grant access to websites.
