# EZClock

A macOS menu bar app for comparing timezones with your clients.

Built for freelancers and consultants who work across multiple timezones.

## Features

- **Menu Bar App**: Quick access from your macOS menu bar
- **Multiple Timezones**: Add any city and see current times at a glance
- **Working Hours**: Configure working hours for each location
- **Overlap Detection**: Instantly see when working hours overlap across all locations
- **12h/24h Format**: Choose your preferred time format

## Installation

Download the latest release from the [Releases](https://github.com/MendyLanda/ezclock/releases) page.

### macOS

1. Download `EZClock_x.x.x_aarch64.dmg` (Apple Silicon) or `EZClock_x.x.x_x64.dmg` (Intel)
2. Open the DMG and drag EZClock to Applications
3. Open EZClock from Applications

## Development

### Prerequisites

- Node.js 22+
- Rust (nightly recommended)
- [Tauri CLI](https://tauri.app/start/prerequisites/)

### Setup

```bash
npm install
npm run tauri dev
```

### Build

```bash
npm run tauri build
```

## Tech Stack

- [Tauri](https://tauri.app/) - Rust-based desktop app framework
- [React](https://react.dev/) - UI framework
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Lucide](https://lucide.dev/) - Icons

## License

MIT
