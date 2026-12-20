# Privacy and permissions

- `storage`: keeps your settings and the last rate in `storage.local`.
- `alarms`: schedules the hourly rate refresh.
- Host permissions for the ECB and BNR sites: the only places the extension fetches from, to download the public rate files.
- Content script on all pages: needed to find and convert prices in page text. Text is processed locally.

Never sent anywhere: page content, page URLs, browsing history. The only requests are to the two rate files, and they carry no page information.
