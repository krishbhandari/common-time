# Common Time

A small, open-source meeting time finder for people in different time zones. Enter each person's local availability and Common Time shows only meeting slots that fully fit everyone, including daylight-saving changes and windows that cross midnight.

## Why this exists

Scheduling across zones often means creating an account, exposing a calendar, or doing error-prone mental arithmetic. Common Time needs none of that: it is a static site, calculations run locally, and there are no analytics, paid APIs, or server-side storage.

## Features

- Two or more people, using IANA time zones supplied by the browser
- 30-, 60-, or 90-minute meetings
- Daylight-saving-aware conversion through `Intl.DateTimeFormat`
- Availability windows that cross midnight
- Optional share links encoded in the URL fragment
- Keyboard-visible focus, labelled controls, live results, and dark-mode support

> Share links contain the names and schedules entered. Treat a link like the schedule itself and send it only to intended recipients.

## Run it

No dependencies are required.

```bash
npm start
# open http://localhost:8000
```

Any static file host can serve the repository as-is.

## Test

```bash
npm run check
```

Tests cover standard time, daylight saving time, overlap, overnight windows, empty results, slot boundaries, and invalid zones.

## Limitations

This is an availability calculator, not a calendar or booking system. It does not check holidays, existing events, or send invitations. Ambiguous or skipped local times during a daylight-saving transition follow the browser's time-zone conversion behavior.

## Roadmap

- Download a chosen slot as an `.ics` calendar file
- Compare several dates at once
- Add translations and a small accessibility audit
- Let participants mark preferred versus merely possible hours

## Authorship and license

This project was built with AI assistance from Muse, based on a personal availability-tool idea and rebuilt as a privacy-friendly public utility. No private project code or data is included.

MIT licensed. See [LICENSE](LICENSE).
