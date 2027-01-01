# Windows development with fictional accounts (#66)

Use one private Windows profile and one trusted checkout. Keep the Git history, package-lock.json, installed Windows node_modules, bundled fonts, Chrome or Edge, Docker Desktop Linux engine and image on disk. Never import real users, VPS settings, dumps or backups. This supports offline editing only. Students still need online exams.

## First setup in PowerShell

From the repository root in a clean shell, check versions and ports. Start Docker Desktop. Ports 3000 and 55466 should have no listeners. The disposable harness uses 3108 and 55432 separately.

```powershell
node -v
npm.cmd -v
git --version
docker --context desktop-linux info --format '{{.OSType}} {{.ServerVersion}}'
Get-NetTCPConnection -LocalPort 3000,55466 -State Listen -ErrorAction SilentlyContinue
$image = 'postgres@sha256:8c56a5f8982cf54400049fdfa1887ac6c3894f9a3c2e1c96646a69a7b9751084'
docker --context desktop-linux image inspect $image --format '{{.Id}}'
```

If missing, while connected use `docker --context desktop-linux pull $image`. Install with `npm.cmd ci` only in a fresh checkout. Never replace a working installation to test the cache.

```powershell
npm.cmd run desk -- setup
npm.cmd run desk -- migrate
npm.cmd run desk -- seed
npm.cmd run desk -- verify
```

Stop at any failure. Setup once creates darsbar-desk16, named volume darsbar-desk16-data, PostgreSQL 16 darsbar_desk on 127.0.0.1 port 55466 and private settings in your Windows home. The ignored .darsbar-desk pairs this checkout with that profile. Keep both files private. The JSON contains plaintext local secrets. Use a private editor with no sync or recording to read only the student, teacher or admin field for desk.student, desk.teacher or desk.admin. Never paste settings into commands, logs, issues or Git. Docker administrators also control this database.

## Daily work

Start Docker Desktop, run `npm.cmd run desk -- start` then `npm run dev` (or npm.cmd run dev if PowerShell blocks npm.ps1). The configured launcher can also start the container itself. Visit http://127.0.0.1:3000/fa/login or /en/login on the same origin. Stop Next with Ctrl+C and run `npm.cmd run desk -- stop`. A missing container is recreated on start from the verified volume. Never prune volumes or reset Docker Desktop.

The launcher passes desk_web and generated auth settings to Next. No migration runs on startup. Keep all other .env files except .env.example outside this checkout. Use a fresh shell without inherited PostgreSQL, Docker, auth, test or deployment overrides. If blocked, check the local desktop-linux context, image, ports and file permissions. Never change a pin to match a server. Stop and investigate missing settings, interrupted setup, drift or a volume mismatch with Headquarters. Avoid forwarding ports.

With the app stopped, repeat migrate to check the reviewed LF hashes, journal and owned schema through 0002 and reapply scoped grants. Only an empty database or the complete matching history is supported. For later migrations obtain a reviewed PR extending the Windows path and its history and schema checks first. Inspect the SQL and preservation tests, then explicitly run migrate and verify. Never run the VPS command or invent disposable proof. Repeat seed to restore missing sample links. It preserves existing credentials and other records. Investigate collisions or changed roles before retrying.

## Verification and reconnecting

With the app stopped and sample records present, run the opt-in check. It repeats migration and seeding, restarts the container and compares records and journal. The general [disposable harness](postgres-local.md) remains independent.

```powershell
$env:RUN_DESK_TEST='1'
node --test tests/windows.mjs
Remove-Item Env:RUN_DESK_TEST
```

For a cache check use a new path with `git worktree add --detach ../desk-cache HEAD`, enter it and run `npm.cmd ci --offline`. Record any missing package separately. Keep the working checkout intact.

Owner acceptance requires physical console access. Never disconnect remote control. Stop Next, the container and Docker Desktop. Disconnect internet while retaining loopback and local Docker networking. Cold-start Docker and follow daily startup. Edit and save a temporary heading in src/app/[locale]/page.tsx, refresh the landing page and undo just that edit. Check both languages, keyboard, mobile and desktop widths, both themes, local fonts and network requests. Sign in as student and staff, refresh /session, log out and confirm protected access redirects. Restart and repeat verify and login. Record date, revision, versions, results and skips on #66 separately from automated evidence.

Commit scoped files offline on the released feature branch with the issue reference after checking staged changes. Reconnect, fetch origin, reconcile with develop and rerun affected checks. Push the feature branch for a reviewed PR to develop. Never synchronize database rows to either VPS.
