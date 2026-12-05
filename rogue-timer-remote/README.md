# Timer Remote

An unofficial phone app for the **Rogue Home Timer 2.0** (it should also work with the Echo Gym Timer 2.0). It talks to the timer directly over Bluetooth, the same way Rogue's app does, so no extra hardware is needed. Not affiliated with Rogue Fitness.

The whole app is one file, `app/index.html`. It works offline once loaded.

## Features

- **Big START/STOP**, plus RESET, +10, COUNT and CLOCK on the main screen.
- **One‑tap countdowns:** 1, 2, 3, 5, 10, 15, 20 and 30 minutes, or any custom time up to 99:59. The app programs the timer and starts it.
- **Interval builder:** set rounds, work and rest with +/– buttons, or pick a preset (20/10 × 8, 30/30 × 10, E2MOM and others). The app enters the timer's settings for you, then starts it. Save any setup to *My workouts*.
- **Workout modes**, each with a ▶ button that selects the mode and starts it: Tabata, Fight Gone Bad, EMOM, Warm‑up, Stopwatch, and re‑run the last intervals.
- **Record a workout:** press keys on the on‑screen remote and save the sequence as a named one‑tap workout.
- **Full remote:** every key on the physical remote, plus NIGHT from the Rogue app. Arrows and volume repeat while you hold them.
- **Live Tabata status:** the timer reports start, stop and each second in Tabata mode, and the app shows it.
- **Pairing like the Rogue app:** a guided setup (get ready, search, pair, then check the timer responds). Then a timer screen with connection status, firmware/hardware version, an **Auto‑Connect** switch, Disconnect and **Forget this device**. Once paired, the app reconnects by itself when opened. Pressing any key while disconnected reconnects first, then sends the key.
- **Quality of life:** keep screen awake, confirm before Power, recent history, undo delete, backup/restore, and a demo mode.
- **Advanced:** a table of every key code with a test button, a raw‑bytes console, and a log of messages from the timer.

## Running it

| Phone | How |
|---|---|
| **iPhone** | Apple blocks Bluetooth in Safari and Chrome. Install the free **Bluefy – Web BLE Browser** from the App Store, open the app's address in it, then tap **Connect**. |
| **Android** | Open the address in **Chrome** → Connect. Use menu → *Add to Home screen* to get an app icon. |

The page has to be served over **https** for Bluetooth to work (GitHub Pages is free and works).

**No Rogue app needed.** Timer Remote connects straight to the timer's Bluetooth. The timer accepts only one connection at a time, though. If you still have the Rogue app with Auto‑Connect on, force‑close it or turn Auto‑Connect off so it doesn't hold the timer.

## Protocol

The timer uses a standard BLE serial module:

- Service `0000ffe0-0000-1000-8000-00805f9b34fb`
- Characteristic `0000ffe1-0000-1000-8000-00805f9b34fb`

Each key press is one 4‑byte write, without response: **`55 AA 01 <code>`**.

| Code | Key | Code | Key | Code | Key |
|---|---|---|---|---|---|
| 00 | Power | 0B | +10 | 13–1C | Digits 0–9 |
| 01 | Mute | 0C | Start/Stop | 1D | Volume + |
| 02 | INT | 0D | Down | 1E | Volume – |
| 03 | COUNT | 0E | Up | 1F | NIGHT *(unconfirmed)* |
| 04 | Stopwatch | 0F | Right | 20 | Warm‑up |
| 05 | Brightness | 10 | Left | 21 | EMOM |
| 06 | FGB | 11 | EXIT | | |
| 07 | TBT | 12 | SET | | |
| 08 | CLOCK | | | | |
| 09 | 12/24 HR | | | | |
| 0A | RESET | | | | |

**Programming intervals:** INT, SET, rounds as 2 digits, SET, work as MMSS, SET, rest as MMSS, SET, EXIT. Then INT, START to run. Rounds = 0 gives a single countdown.

**Notifications** (Tabata mode only): `01 02 50 <event>`. The event is `00` for each second, `03` start, `05` stop, `07` back to the clock.

Credit to the people who worked this out:
- [boardsesh BLE spec](https://github.com/boardsesh/boardsesh/blob/main/docs/boards/ROGUE_TIMER_BLE_SPEC.md), decompiled from the Rogue Android app.
- [jgilbs/ha-rogue-timer](https://github.com/jgilbs/ha-rogue-timer), tested on real hardware. Its key map is the one used here where the two sources differ (Up/Down, and Mute/Brightness/Start).

If ▲ and ▼ move the wrong way on your timer, turn on **Setup → Advanced → Swap ▲ / ▼**.
