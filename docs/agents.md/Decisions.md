# Darsbar decisions

Record durable choices with their rationale and what would justify revisiting them. Mark superseded entries when a later decision replaces them.

## 001 · Keep demo releases separate

Use the preview branch and stable demo URL for experiments so a design iteration cannot accidentally replace the public site. Production releases require a separate request.

## 002 · Keep both visual themes

Preserve the violet and mint palette, Persian and English layouts, and light and dark modes. Use translucent surfaces where text remains readable. Keep solid fallbacks for reduced transparency. Revisit if contrast or rendering performance suffers.

## 003 · v0.2.0 rebuild and v1 classroom scope

The existing prototype stays at v0.1.0. The next milestone is v0.2.0, replacing the proposed v0.1.1 label. The first classroom release should save teaching time by making it easy to assign practice and review individual answers.

- Start with Hosein teaching English to his own students. He creates accounts and issues credentials. Login only. Give each student a unique student ID. Phone collection and the exact login field remain undecided.
- The teacher dashboard centers on course management. Teachers own the material they create. Start with courses, ordered units and quizzes containing questions. Unit counts vary. A separate session layer is optional pending a concrete use case.
- A student may enroll in multiple courses. Leave room for several teachers to teach the same student and for subjects beyond English. Sharing a student does not automatically grant access to another teacher's content or results.
- Allow one timed attempt per assigned quiz. Only the first score counts. Save answers as work progresses and permit one return after a connection loss within the same attempt. Keep the attempt policy configurable later.
- Defer parent accounts, teacher content sharing, public signup and monetization. No subscription or freemium implementation is planned.

Open questions include the timer during a disconnection, what consumes the single return, what to do at expiry or another interruption, and how long to retain historical answers.
