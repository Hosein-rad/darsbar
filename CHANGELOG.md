# Darsbar changelog

Summarize changes that teachers and students can see. Group changes by version and keep the latest first.

## Unreleased · 0.2.0

- Added server support for explicit teacher class access and current rosters alongside individual student grants.

- Failed sign-ins show attempts used and remaining. A 30-minute countdown starts on the third failure. The fifth blocks sign-in until the timer ends (#40).
- Students can sign in with full dotted English and Persian names. Existing usernames and codes still work (#40).
- Restored readable Persian labels and warnings on the login and session replacement screens (#40).
- Students can use their English username, Persian username or student code with the same PIN. Signing in elsewhere asks for confirmation before ending the previous session (#40).
- Use one username and password form without choosing an account type (#24).
- Sign in with a student username and PIN or a staff username and password in Persian or English. Sign out from the protected confirmation page (#6).

- Switch between Persian and English with the globe link. Darsbar remembers the selected language and serves both fonts locally (#9).
- Adopt GitHub Issues and develop for the rebuild.
- Replace the static demo with a Persian landing page that follows the device color scheme (#7).

## 0.1.0 · Demo

- Students can practice three ten-question English lessons, resume unfinished attempts and review their answers.
- Teachers can filter student submissions and inspect scores and lesson-level results in the same browser.
- Persian and English interfaces support right-to-left and left-to-right layouts.
- Added loading placeholders, motion preferences, light and dark themes, and translucent panels.

### Selected milestones

| Change | Commit |
| --- | --- |
| First working prototype | [39b672c](https://github.com/Hosein-rad/darsbar/commit/39b672cf6ef2358f30bdb247886cdd18c564816b) |
| Persian and English, two student accounts | [749ba78](https://github.com/Hosein-rad/darsbar/commit/749ba7812b730a7ecbd40e24a992df129fd74c62) |
| Simplified usernames | [ef93068](https://github.com/Hosein-rad/darsbar/commit/ef9306821259f098c2c1ddd7bd8634dd584960c9) |
| Motion and loading states | [8b91f66](https://github.com/Hosein-rad/darsbar/commit/8b91f6632a9e2e441ac84ec2cda4297fc4f45417) |
| Light and dark modes | [ec00c6b](https://github.com/Hosein-rad/darsbar/commit/ec00c6be6c491cb66117b8aa09dc06dc4a207cc7) |
| Frosted glass theme | [72be2b3](https://github.com/Hosein-rad/darsbar/commit/72be2b382260e6a19cc4e7b168a1222687b0dd09) |
