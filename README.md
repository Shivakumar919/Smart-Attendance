# SmartQR – Student Attendance Viewer

A frontend-only React + TypeScript web application for college attendance using QR codes printed on student ID cards.

## Features

- **Live QR Camera Scanner**: Uses `html5-qrcode` (`Html5Qrcode` API) with webcam and mobile rear-camera support, camera selection, and automatic cleanup.
- **Department Identification**: Reads the complete QR ID and identifies the department from the final character (`4` → ECE, `5` → CSE).
- **Duplicate Prevention**: Prevents duplicate attendance entries for the same QR ID and displays clear status notifications.
- **Manual QR Input**: Optional testing input to identify students without a camera.
- **Department Filtering & Search**: Filter by All Departments, CSE, or ECE, search by QR ID, and sort by scan time.
- **CSV & Excel (.xlsx) Export**: Download All, CSE, or ECE attendance reports with timestamps.
- **Temporary Session State**: All records live in React state only (no backend, database, or browser storage).

## Installation & Running

```bash
npm install
npm run dev
```

Open the local URL in your browser and grant camera permission when starting the scanner.
