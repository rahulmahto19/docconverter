# DocConverter

A full-stack web application for document conversion and PDF editing.

## Features

- Document Conversion: Word ↔ PDF, Image ↔ PDF, Excel → PDF, PowerPoint → PDF
- PDF Editing: Merge, Split, Compress, Rotate, Add Watermark, Remove Pages, Rearrange

## Tech Stack

- Frontend: React.js with Tailwind CSS
- Backend: Node.js + Express.js
- Python: For complex conversions

## Installation

1. Install dependencies:
   ```bash
   npm run install-all
   ```

2. Start the application:
   ```bash
   npm start
   ```

This will start both the client (http://localhost:3000) and server (http://localhost:5000).

## Usage

1. Upload files via drag & drop or click to browse.
2. Select a conversion tool.
3. Click Convert to process the file.
4. Download the converted file.

## Project Structure

- `client/`: React frontend
- `server/`: Node.js backend
- `python/`: Python conversion scripts