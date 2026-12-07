# CONNECTA

CONNECTA is a Flutter-based, Android-first one-to-one communication app. The visual prototype is being rebuilt natively from the Google AI Studio React reference.

## Product direction
- Free to use, no advertisements.
- White interface with CONNECTA teal (`#16A6A1`) brand identity.
- Email-based accounts, unique CONNECTA IDs, one-to-one connections and messaging.
- One-to-one audio/video calls, 24-hour status updates, privacy and notification controls.
- No groups, channels, communities or business accounts.

## Technology plan
- Flutter / Dart client.
- Firebase Authentication, Cloud Firestore, Firebase Storage and Firebase Cloud Messaging.
- WebRTC with signaling and TURN infrastructure for real-time calls.

## Current implementation status
- Native Flutter splash, welcome, login, registration, verification and profile setup screens.
- Shared CONNECTA logo widget, teal/white Material 3 theme and Android launcher icon.
- Local UI preview for chats, contact discovery, text messaging, updates, call history and settings.
- Preview data is local only. Authentication, account persistence, cloud messaging, media uploads and real calls are not connected yet.

## Run locally
```powershell
flutter pub get
flutter analyze
flutter run -d <android-device-id>
```

## Release build
```powershell
flutter build apk --release
```

The current release variant is signed with Flutter's default debug signing configuration for device testing only. Before Play Store publishing, configure a private upload keystore, protect its passwords outside version control, and update the release signing configuration.

## Firebase setup required
1. Create a Firebase project owned by the app publisher.
2. Register Android application ID `com.connecta.connecta`.
3. Enable Email/Password Authentication, Firestore, Storage and Cloud Messaging.
4. Install Firebase CLI and FlutterFire CLI, sign in to the Firebase account, then run `flutterfire configure`.
5. Apply Firestore security rules and Storage rules before allowing real user data.

Never commit private signing keys, passwords, service-account JSON files or `.env` files.