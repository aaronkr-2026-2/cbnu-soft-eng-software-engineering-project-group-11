# Run FiLog

FiLog is an iOS app with its own Swift module, so it needs a Mac with Xcode. It does **not** run in Expo Go.

## Requirements

| Tool | Version used |
| --- | --- |
| macOS with Xcode | Xcode 27 (iOS 16.4+ Simulator or iPhone) |
| Node.js | 22.x (22.13 or later, matching the CI major version) |
| CocoaPods | `pod --version` works |

## Check the code (any OS, 1 minute)

```bash
git clone git@github.com:aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-11.git filog
cd filog
npm ci
npm run lint && npm run typecheck && npm test && npm run build
```

## Run on the iOS Simulator (Mac, about 10 minutes the first time)

No Apple Developer account is needed for the Simulator.

```bash
# 1. Native dependencies
cd ios && pod install && cd ..

# 2. Start Metro (keep this terminal open; it serves the JavaScript on port 8081)
npx expo start

# 3. In a second terminal: build without signing, install and open
xcodebuild -workspace ios/FiLog.xcworkspace -scheme FiLog -configuration Debug \
  -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath ios/build CODE_SIGNING_ALLOWED=NO build
xcrun simctl boot "iPhone 17"            # any available iPhone: xcrun simctl list devices
open -a Simulator
xcrun simctl install booted ios/build/Build/Products/Debug-iphonesimulator/FiLog.app
xcrun simctl launch booted com.manhduong2003.filog
```

You should see Home ("No rolls yet") with a three-step tour. To try photos, drag images onto the Simulator window to add them to its Photos library, then create a roll and tap **Add photos**.

In an unsigned Simulator build, **iCloud Sync shows as unavailable**. That is expected: it needs a signed build with the iCloud capability.

## Run from Xcode (developer's Mac, or with your own team)

1. `cd ios && pod install`, then `open ios/FiLog.xcworkspace` (the workspace, not the `.xcodeproj`).
2. Start Metro with `npx expo start`.
3. Choose the **FiLog** scheme and a Simulator or a connected iPhone, then **Run**.

On a real iPhone you need a signing team. The project is set to team `ZBTP6S3362`. With your own (free) team, change **Signing & Capabilities → Team** and the bundle ID, and set the build setting `FILOG_CODE_SIGN_ENTITLEMENTS` to `FiLog/FiLog.entitlements` (no iCloud), because a free team cannot use CloudKit. *(Not verified in the fresh-clone test.)*

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "FiLog PhotoKit module requires a new iOS build" | You are in Expo Go or an old build. Build the app as above. |
| Red screen "No bundle URL present" | Metro is not running on port 8081. Run `npx expo start`. |
| Link error `facebook::react::Sealable::Sealable()`, or launch crash (SIGBUS in `facebook::react::Props::Props()`) after `pod install` | The prebuilt React/Expo binaries are the wrong Debug/Release flavor. Each prebuilt pod keeps a `.last_build_configuration` marker under `ios/Pods`; make the markers match the binaries actually extracted (compare md5 with the `*-debug.tar.gz` / `*-release.tar.gz` files), then rebuild. A fresh clone with a single `pod install` did not hit this. |
| Tempted to run `expo prebuild --clean` | Don't: `ios/` is maintained by hand and would be overwritten ([ADR 0003](../architecture/adr/0003-maintain-native-ios-project.md)). |

## Verified

Fresh clone into an empty folder on 2026-12-10 (macOS, Xcode 27, Node 24): `npm ci` 5 s, lint and type check clean, all tests pass, `pod install` OK, unsigned Simulator build succeeded (about 6 minutes in total), app launched on an iPhone 17e Simulator and showed Home.
