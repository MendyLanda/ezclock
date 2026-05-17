# EZClock

A macOS menu bar timezone app for remote workers. Quickly see what time it is across multiple cities and find the best meeting times.

## Features

- **Menu bar app** - Lives in your menu bar, click to open the popup panel
- **City pills** - Toggle cities on/off (TLV, NY, SF, VIE by default)
- **Time display** - See current time for each enabled city with working hours indicator
- **Timeline scrubber** - Drag up/down to scrub through time and see what time it will be everywhere
- **Working hours overlap** - Red-green scale showing when all selected cities are in working hours
- **Settings** - Configure cities, working hours per city, and 12/24h format
- **Native macOS behavior** - Click outside the popup to close it, no dock icon

## Use Case

Perfect for freelancers and remote workers who schedule meetings across time zones. Quickly answer: "If it's 5pm for me in Tel Aviv, what time is it for my clients in NY, SF, and Vienna? Are we all within working hours?"

## Development

```bash
# Install dependencies
bun install

# Run in development mode
bun run tauri dev

# Build for production
bun run tauri build
```

## Tech Stack

- [Tauri 2](https://v2.tauri.app/) - Cross-platform desktop app framework
- [tauri-nspanel](https://github.com/ahkohd/tauri-nspanel) - Native macOS panel behavior
- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Zustand](https://zustand.surge.sh/) - State management

## Releases

GitHub Actions automatically builds and releases `.dmg` files when you push a version tag:

```bash
# Update version in package.json, src-tauri/tauri.conf.json, and src-tauri/Cargo.toml
# Then tag and push
git tag v0.1.0
git push origin v0.1.0
```

## License

MIT
