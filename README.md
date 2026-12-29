# CIN & LLPIN Checker — FileSure Take-Home Project

A fast, modular, zero-dependency web application to validate and decode Indian **21-character Corporate Identity Numbers (CIN)** and **LLP Identification Numbers (LLPIN)**.

## Project Structure
```
filesure-cin-checker/
├── index.html      # Main HTML layout
├── style.css       # Custom styles & print report rules
├── data.js         # MCA state/ROC codes (incl. 2026 splits), company types, NIC sectors & presets
├── validator.js    # CIN/LLPIN validation engine & smart OCR auto-fix logic
├── app.js          # UI controller, analytics, filters, modal & CSV/TSV export
├── README.md       # Documentation
└── ai-chats/       # Unedited AI conversation exports (.md)
```

## Features
- **Strict MCA Format Validation**: Verifies listing status (`L`/`U`), 5-digit NIC code, valid Indian state/UT & **2026 ROC split codes** (`DC`, `MR`, `ME`, `UW`, `WR`), incorporation year (1850–2026), company ownership codes (`PLC`, `PTC`, `OPC`, `GOI`, `NPL`, etc.), and 6-digit registration numbers.
- **LLPIN Support**: Validates `AAA-1234` format and pinpoints missing hyphens or invalid character positions.
- **Interactive CIN Anatomy Bar**: Hover or tap any segment to understand what each part of a CIN represents.
- **Smart OCR Auto-Fix Suggestions**: Detects common typos (`O` vs `0`, `I` vs `1`, extra spaces, lowercase, missing LLPIN hyphens) with one-click fixes.
- **Batch Portfolio Analytics**: Clickable top-state filters and incorporation era distribution bars.
- **Export & Print**: Download filtered results as **CSV**, copy as **TSV**, or print a clean PDF audit report.
- **Drag-and-Drop**: Upload `.txt` or `.csv` files directly.

## How to Run Locally
Open `index.html` directly in any browser — no build step or server required.

## Deployment
Deploy directly to **GitHub Pages**, **Netlify Drop**, or **Vercel** as a static site.
