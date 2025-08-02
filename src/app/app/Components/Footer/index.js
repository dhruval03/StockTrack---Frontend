// src/app/Components/Footer/index.js
export default function Footer() {
  return (
    <footer className="bg-gray-100 text-center py-3 text-sm text-gray-600">
      © {new Date().getFullYear()} StockTrack. All rights reserved.
    </footer>
  );
}
