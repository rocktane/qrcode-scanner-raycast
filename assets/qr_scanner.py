#!/Users/yohan/.pyenv/versions/3.12.2/bin/python3
"""
QR Code Scanner for Raycast
Scans QR codes from MacBook camera with improved error handling and output.
"""

import sys
import os
import time
import re
import json
import subprocess
from typing import Optional, Dict, Any

# Set library path for zbar on macOS
os.environ['DYLD_LIBRARY_PATH'] = '/opt/homebrew/opt/zbar/lib'

from pyzbar import pyzbar
import cv2

# Configuration
DEFAULT_TIMEOUT = 12.0
URL_PATTERN = re.compile(r"^https?://", re.IGNORECASE)


class QRScanner:
    """Enhanced QR Code scanner with better feedback and error handling."""

    def __init__(self, timeout: float = DEFAULT_TIMEOUT):
        self.timeout = timeout
        self.cap: Optional[cv2.VideoCapture] = None

    def _send_result(self, success: bool, message: str, data: Optional[str] = None, is_url: bool = False):
        """Send structured JSON result to stdout for Raycast parsing."""
        result = {
            "success": success,
            "message": message,
            "data": data,
            "is_url": is_url
        }
        print(json.dumps(result))
        sys.stdout.flush()

    def _send_progress(self, elapsed: float):
        """Send progress update every second."""
        remaining = max(0, int(self.timeout - elapsed))
        if remaining > 0 and int(elapsed) % 1 == 0:
            sys.stderr.write(f"Scanning... {remaining}s remaining\n")
            sys.stderr.flush()

    def _open_camera(self) -> bool:
        """Open camera with error handling."""
        try:
            self.cap = cv2.VideoCapture(0)
            if not self.cap.isOpened():
                self._send_result(False, "Impossible d'ouvrir la caméra. Vérifiez les permissions.")
                return False

            # Set camera properties for better performance
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            self.cap.set(cv2.CAP_PROP_FPS, 30)

            return True
        except Exception as e:
            self._send_result(False, f"Erreur lors de l'ouverture de la caméra: {str(e)}")
            return False

    def _release_camera(self):
        """Safely release camera resources."""
        if self.cap is not None:
            self.cap.release()
            cv2.destroyAllWindows()

    def scan(self) -> Optional[str]:
        """
        Scan for QR codes until found or timeout.
        Returns the decoded QR code data or None.
        """
        if not self._open_camera():
            return None

        start_time = time.time()
        last_progress = 0
        found_data = None

        try:
            # Allow camera to warm up
            time.sleep(0.5)

            while time.time() - start_time < self.timeout:
                ret, frame = self.cap.read()

                if not ret:
                    time.sleep(0.05)
                    continue

                # Decode QR codes from frame
                barcodes = pyzbar.decode(frame)

                if barcodes:
                    # Get the first QR code found
                    found_data = barcodes[0].data.decode("utf-8", errors="ignore")
                    break

                # Send progress update
                elapsed = time.time() - start_time
                if int(elapsed) > last_progress:
                    self._send_progress(elapsed)
                    last_progress = int(elapsed)

                time.sleep(0.05)  # Small delay to reduce CPU usage

        except KeyboardInterrupt:
            self._send_result(False, "Scan annulé par l'utilisateur.")
            return None
        except Exception as e:
            self._send_result(False, f"Erreur lors du scan: {str(e)}")
            return None
        finally:
            self._release_camera()

        return found_data

    def process_result(self, data: str, auto_copy: bool = True, auto_open_urls: bool = True) -> bool:
        """Process scanned QR code data."""
        is_url = bool(URL_PATTERN.match(data))

        # Copy to clipboard if enabled
        if auto_copy:
            try:
                subprocess.run(["pbcopy"], input=data.encode("utf-8"), check=True)
            except Exception as e:
                self._send_result(False, f"Erreur lors de la copie: {str(e)}")
                return False

        # Open URL if it's a URL and auto-open is enabled
        if is_url and auto_open_urls:
            try:
                subprocess.run(["open", data], check=True)
            except Exception as e:
                self._send_result(False, f"Erreur lors de l'ouverture de l'URL: {str(e)}")
                return False

        # Send success result
        if is_url:
            clipboard_msg = " (copié dans le presse-papier)" if auto_copy else ""
            opened_msg = " et ouvert" if auto_open_urls else ""
            self._send_result(True, f"URL détectée{opened_msg}: {data}{clipboard_msg}", data, True)
        else:
            clipboard_msg = " (copié dans le presse-papier)" if auto_copy else ""
            self._send_result(True, f"QR code détecté{clipboard_msg}: {data}", data, False)

        return True

    def run(self, auto_copy: bool = True, auto_open_urls: bool = True):
        """Main execution method."""
        # Scan for QR code
        data = self.scan()

        if data is None:
            self._send_result(False, f"Aucun QR code détecté en {self.timeout}s.")
            sys.exit(1)

        # Process the result
        if self.process_result(data, auto_copy, auto_open_urls):
            sys.exit(0)
        else:
            sys.exit(1)


def main():
    """Entry point for the scanner."""
    # Parse command line arguments
    timeout = DEFAULT_TIMEOUT
    auto_copy = True
    auto_open_urls = True

    if len(sys.argv) > 1:
        try:
            timeout = float(sys.argv[1])
        except ValueError:
            print(json.dumps({"success": False, "message": "Invalid timeout value"}))
            sys.exit(1)

    if len(sys.argv) > 2:
        auto_copy = sys.argv[2].lower() in ("true", "1", "yes")

    if len(sys.argv) > 3:
        auto_open_urls = sys.argv[3].lower() in ("true", "1", "yes")

    # Run the scanner
    scanner = QRScanner(timeout)
    scanner.run(auto_copy, auto_open_urls)


if __name__ == "__main__":
    main()
