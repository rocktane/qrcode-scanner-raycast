/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `scan-qrcode` command */
  export type ScanQrcode = ExtensionPreferences & {
  /** Scan Timeout - Maximum time to wait for QR code detection (seconds) */
  "timeout": string,
  /** Auto-open URLs - Automatically open detected URLs in browser */
  "autoOpenUrls": boolean,
  /** Auto-copy to Clipboard - Automatically copy scanned content to clipboard */
  "autoCopy": boolean
}
}

declare namespace Arguments {
  /** Arguments passed to the `scan-qrcode` command */
  export type ScanQrcode = {}
}

