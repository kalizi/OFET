# OFET

OFET (Open Fast Expense Tracker) is a mobile-first expense tracker built with Expo and React Native.
It is designed for very fast entry: tap preset amounts, optionally add details, and register an expense in seconds.

## Screenshots

<p float="left">
  <img src="screenshots/00-home.jpg" width="18%" />
  <img src="screenshots/01-menu.jpg" width="18%" />
  <img src="screenshots/02-adding-books.jpg" width="18%" />
  <img src="screenshots/03-history.jpg" width="18%" />
  <img src="screenshots/04-receipt.jpg" width="18%" />
</p>

## Features

- Fast main entry flow with preset amount buttons
- Receipt simulator (`Simula scontrino`) for building multi-line totals
- Expense history view
- Settings for reusable categories and stores
- Local persistence with AsyncStorage

## Tech Stack

- Expo + Expo Router
- React Native + TypeScript
- AsyncStorage for local data
- Expo Haptics and Ionicons for UX polish

## Project Structure

- `app/`: route screens (`index`, `scontrino`, `history`, `settings`)
- `components/`: reusable UI blocks
- `lib/`: formatting, storage, and domain types
- `assets/`: static assets, including the Upheaval font

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run start
```

3. Run on a target platform:

```bash
npm run android
npm run ios
npm run web
```

## Scripts

- `npm run start`: start Expo dev server
- `npm run android`: open Android target
- `npm run ios`: open iOS target
- `npm run web`: open web target
- `npm run lint`: run Expo ESLint checks
- `npm run reset-project`: reset starter scaffolding

## UI Notes

- OFET wordmark uses the bundled `Upheaval` font
- App icon by [Read on freeicons.io](https://freeicons.io/icon/shopping-icons/receipt-icon-37770#)
- Primary action color: `#E63946`
- Success state: `#40916C`
- Background: `#F2F2F7`

## Future Improvements

- Camera OCR:
  Scan paper receipts with the camera and extract line items/total automatically.
- Voice recognition + feature extraction:
  Add Whisper-based voice input for expense capture and use a small language model
  (for example Gemma-class models) to structure the transcript into useful fields
  such as amount, category, store, and note.

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests/lint passing
4. Open a pull request with a clear description

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE).
