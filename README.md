# Spelling Practice App for Kids

A fun, configurable spelling test app for kids. Enter a list of words, listen to pronunciations, type your answers, and get instant feedback!

## Features
- Input words manually or upload from text/Excel
- Words are pronounced with a gap between each
- User types the word, clicks Next or auto-advances on timer
- Option to replay pronunciation for each word
- Final score and detailed results at the end
- Configurable: timer duration, pause, randomize words, input source
- Future extensibility for database storage

## Getting Started

### Prerequisites
- Node.js (v18 or later recommended)
- npm (comes with Node.js)

### Install dependencies
```
npm install
```

### Run the app in development mode
```
npm run dev
```

Open your browser to the local address shown in the terminal (usually http://localhost:5173).

### Build for production
```
npm run build
```

### Preview production build
```
npm run preview
```

## Architecture Overview

See the `architecture-diagram.png` for a high-level overview of the app structure and extensibility points.

## Extending the App
- To add database storage, implement the data service interface in `/src/services/`
- To add new input formats, extend the word input component

---

This project was bootstrapped with Vite + React.
