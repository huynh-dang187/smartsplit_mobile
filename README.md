
# SmartSplit — AI-Powered Group Expense & Receipt Splitter
![SmartSplit CI](https://github.com/huynh-dang187/smartsplit_mobile/actions/workflows/ci.yml/badge.svg)
A full-stack mobile application that helps groups quickly split dining and travel bills using **Gemini Vision AI**, distribute taxes and surcharges proportionally (**Pro-rata**), optimize debt settlements, and integrate **VietQR** payments.

---

## Key Features

- **AI Receipt Scanner (Gemini Vision):** Capture photos or select receipts from the gallery to automatically extract line items, unit prices, VAT, service charges, and discounts, with automatic total discrepancy alerts.
- **Real-time Pro-rata Calculation:** Tap to assign members to individual items; automatically distributes net taxes and discounts proportionally based on each person's share with penny-accurate rounding.
- **Debt Simplification & VietQR:** Aggregates net group balances, minimizes the number of transfers required, and generates **VietQR** codes pre-filled with bank account details, exact amounts, and transfer notes.
- **Production Cloud Backend:** Statelessly containerized with Docker Multi-stage builds and deployed on **Google Cloud Run (Singapore)**.

---

## System Architecture

```mermaid
flowchart LR
    A[Flutter Mobile App<br/>BLoC / Cubit + Dio] -->|HTTPS REST API| B[Google Cloud Run<br/>asia-southeast1<br/>Docker Multi-stage]
    B -->|Express + TypeScript<br/>JWT + Zod + Multer RAM| C[(MongoDB Atlas)]
    B -->|Image Buffer| D[Gemini Vision API]
    A -->|Generate QR| E[VietQR API]
```

### Technical Highlights
- **Stateless Containerization:** Processes receipt images directly in RAM (`multer.memoryStorage()`) and streams buffers straight to Gemini Vision without writing temporary files to disk, ensuring full compatibility with Google Cloud Run's Scale-to-Zero architecture.
- **Docker Multi-stage Build:** Separates TypeScript compilation (`builder`) from the production runtime (`runner` on `node:20-alpine` with `npm ci --omit=dev`), minimizing image size and reducing Cold Start latency.
- **Clean Feature-first Flutter Architecture:** Implements BLoC/Cubit with cleanly separated `data/infrastructure` and `presentation` layers, achieving `0 issues` in `flutter analyze` and passing all **35+ unit/widget tests**.

---

## Tech Stack

- **Mobile:** Flutter, Dart, BLoC / Cubit, Dio, Image Picker, VietQR.
- **Backend:** Node.js, Express.js, TypeScript, Zod, Mongoose, JWT, Multer.
- **Database & AI:** MongoDB Atlas, Google Gemini Vision API.
- **DevOps & Cloud:** Docker (Multi-stage), Google Cloud Run, Google Cloud Build, Artifact Registry, Cloud Logging & Monitoring.

---

## Getting Started (Local Setup)

### 1. Backend (`/backend`)
```bash
cd backend
cp .env.example .env   
npm install
npm run dev
```

### 2. Mobile (`/mobile`)
```bash
cd mobile
flutter pub get
flutter test          
flutter run
```
