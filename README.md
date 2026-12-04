# SmartSplit — AI-Powered Group Expense & Receipt Splitter

[![SmartSplit CI](https://github.com/huynh-dang187/smartsplit_mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/huynh-dang187/smartsplit_mobile/actions/workflows/ci.yml)
![Flutter](https://img.shields.io/badge/Flutter-BLoC%2FCubit-02569B?logo=flutter&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express%20%7C%20TypeScript-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?logo=mongodb&logoColor=white)
![Google Cloud Run](https://img.shields.io/badge/Deploy-Google%20Cloud%20Run-4285F4?logo=googlecloud&logoColor=white)
![Gemini AI](https://img.shields.io/badge/AI-Gemini%20Vision%20API-8E75B2?logo=googlegemini&logoColor=white)

**SmartSplit** is a full-stack mobile application designed to eliminate manual receipt calculations in group dining and travel. Users snap a photo of any receipt, let **Gemini Vision AI** extract itemized prices, VAT, and discounts, assign items per person, and settle simplified group debts instantly via **VietQR**.

---

## Live Links & Artifacts

* **Interactive API Documentation (Swagger UI):** [https://smartsplit-api-173236138687.asia-southeast1.run.app/api-docs](https://smartsplit-api-173236138687.asia-southeast1.run.app/api-docs)
* **Production API Health Check:** [https://smartsplit-api-173236138687.asia-southeast1.run.app/health](https://smartsplit-api-173236138687.asia-southeast1.run.app/health)
* **Android Release APK:** [Download Latest Release](https://github.com/huynh-dang187/smartsplit_mobile/releases/latest)
* **CI Pipeline Runs:** [GitHub Actions Workflow](https://github.com/huynh-dang187/smartsplit_mobile/actions)

---

## Core Engineering Highlights

* **Stateless In-Memory Receipt OCR (`Gemini Vision API`):** Processes uploaded receipt images directly from RAM (`multer.memoryStorage()`) without disk I/O overhead, extracting line items, quantities, tax, service charges, and detecting receipt total discrepancies (`isDiscrepancy`).
* **Penny-Accurate Pro-Rata Splitting Engine:** Distributes taxes, service fees, and discounts proportionally based on each member's consumed items using integer VND rounding and remainder ($\Delta$) reconciliation so total shares always match the exact bill amount.
* **Greedy Debt Simplification & VietQR Settlement:** Minimizes the number of peer-to-peer transfers within a group and dynamically generates Napas-compliant **VietQR** payment codes pre-filled with beneficiary bank BIN, account number, exact amount, and transfer note.
* **Feature-First Flutter Architecture & Automated Testing:** Built with **BLoC/Cubit**, **Dio**, and **GetIt**, backed by **45 automated unit & widget tests** enforced via **GitHub Actions CI** on every push to `main`.

---

## System Architecture & Tech Stack

```text
┌─────────────────────────────┐        HTTPS / REST (JSON + Multipart)        ┌──────────────────────────────────────────┐
│     Flutter Mobile App      │ ───────────────────────────────────────────▶ │   Express + TypeScript Stateless API     │
│  • BLoC / Cubit State Mgmt  │                                              │  • Zod Request Validation & JWT Auth     │
│  • Dio HTTP Client          │ ◀─────────────────────────────────────────── │  • Pro-Rata & Debt Simplification Engine │
│  • Dynamic VietQR Generator │                                              │  • OpenAPI 3.0 / Swagger UI (/api-docs)  │
└─────────────────────────────┘                                              └────────────────────┬─────────────────────┘
                                                                                                  │
                                                                          ┌───────────────────────┴───────────────────────┐
                                                                          ▼                                               ▼
                                                            ┌───────────────────────────┐                   ┌───────────────────────────┐
                                                            │     Google Gemini API     │                   │       MongoDB Atlas       │
                                                            │  (Multimodal Vision OCR)  │                   │  (Users, Groups, Bills)   │
                                                            └───────────────────────────┘                   └───────────────────────────┘
```

| Layer | Technologies |
| :--- | :--- |
| **Mobile Client (`mobile/`)** | Dart, Flutter, `flutter_bloc`, `dio`, `get_it`, `shared_preferences`, `image_picker` |
| **Backend API (`backend/`)** | Node.js 20, Express, TypeScript, Zod, Mongoose, JWT, `multer`, `swagger-ui-express` |
| **AI & Database** | Google Gemini Vision API (`@google/generative-ai`), MongoDB Atlas |
| **DevOps & Cloud** | Docker (Multi-stage `node:20-alpine`), Google Cloud Run (`asia-southeast1`), GitHub Actions CI |

---

## Local Setup & Running

### 1. Backend API (`backend/`)
```bash
cd backend
npm install
cp .env.example .env   # Configure PORT, MONGODB_URI, JWT_SECRET, GEMINI_API_KEY
npm run dev            # Runs at http://localhost:3000 (Swagger at /api-docs)
```

### 2. Flutter Mobile App (`mobile/`)
```bash
cd mobile
flutter pub get
flutter test           # Run all 45 unit & widget tests
flutter run            # Launch on Android/iOS emulator or physical device
```

---

## Author

**Huỳnh Nguyễn Đăng** — Information Technology Student @ Ho Chi Minh City University of Transport (UTH)  
* **GitHub:** [@huynh-dang187](https://github.com/huynh-dang187)