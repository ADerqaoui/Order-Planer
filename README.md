# Rosenberg Parts Planner

Portable internal web app for planning Rosenberg connector and cable orders for rig-lab work.

## What is included

- React + Vite + TypeScript app
- Seed catalogue with HFM, H-MTD, Fakra, Ethernet, and rig kit demo data
- Expandable catalogue rows with variants and quantity controls
- Rig kit ordering with live totals
- Sticky live order preview with validation checklist
- Excel export using `xlsx`
- Exported order archive in History
- History search, status editing, reorder, and export-copy actions
- JSON backup/import for moving data between machines, including replace or merge import modes
- Browser `localStorage` persistence, with no backend or database server
- Storage size warning for large local data files and uploaded photos

## Editing catalogue and rig kits

Users can manage data directly in the app:

- Use **Add item** in Catalogue to create a new catalogue item.
- Expand a catalogue row and use **Edit item** to modify item data, upload a photo, add more cable lengths/variants, or delete variants.
- Use **Delete item** to remove a catalogue item.
- Use **Add kit** in Rig Kit to create a predefined bundle.
- Use **Edit kit** to modify kit metadata and included parts.
- Use **Delete kit** to remove a kit.
- Use **Harness Builder** to drag catalogue parts onto a graph canvas and connect connector nodes to cable nodes.
- Click connector nodes in Harness Builder to view an Excel-like pinout table.
- Click cable nodes in Harness Builder to view an Excel-like cable data table with color code, cable type, signal/use, and gauge.
- Use the connection table to review or remove harness connections before saving as a kit.

All edits are saved in browser storage and are included in JSON backups.

Prices are shown in SEK. Cable lengths are shown in metres.

## Working with orders

1. Add a rig kit or catalogue variant to the order using the quantity controls.
2. Fill in requester, team, Jira ticket, rig reference, and notes in the sticky **Live order** panel.
3. Review total price, worst time lead, and validation status.
4. If validation is blocked, use the checklist to fix missing quantity, price, supplier, time lead, part number, or drawing/reference.
5. Click **Export Excel**.
6. Go to History when the real supplier order has been sent or completed.
7. Use **Mark sent**, **Validate done**, or the status dropdown to track the real order state.

Successful Excel exports are automatically archived in History with status **Draft**. This means the Excel file exists, but the real order has not been validated as sent or completed yet. Use History to mark the order as **Sent to supplier**, **Waiting supplier**, **Completed**, or **Archived**.

## Install

```bash
npm install
```

## Run in development

```bash
npm run dev
```

Open the local URL shown by Vite, usually `http://localhost:5173`.

## Header logo and photo

The header can use approved local image files.

Save the truck/header photo as:

```text
public/brand-hero.webp
```

Save an approved logo image as:

```text
public/volvo-logo.png
```

Then restart the app or hard refresh the browser. If the logo file is missing, the app shows a fallback **VOLVO AB** badge.

## Build

```bash
npm run build
```

The static build is written to `dist/`.

## Preview the static build

```bash
npm run preview
```

This serves the built `dist/` folder locally so you can verify the production bundle.

## Share with another user

1. Copy the project folder to the other machine.
2. Run `npm install`.
3. Run `npm run build`.
4. Serve or open the built app through a static file server. `npm run preview` is the simplest local option.

For a lightweight internal share, copy the `dist/` folder to any static web server. The app does not need a backend.

## Move data to another machine

The app stores catalogue data, rig kits, and history in the browser on each machine.

1. On the source machine, open the app.
2. Use **Save Data File** in the Backup panel.
3. Move the downloaded JSON file to the target machine.
4. Open the app on the target machine.
5. Use **Upload / Update Data** and select the file.
6. Review the import preview.
7. Choose **Replace all local data** or **Merge safe by ID**.
8. Confirm the import.

The imported backup updates the local catalogue, rig kit, and history data in that browser. Use **Replace all local data** for a clean transfer. Use **Merge safe by ID** when combining another user's exported data with local changes.

The Backup panel shows the current data file size. If it becomes large, reduce uploaded photo sizes or archive old history before sharing the app.

## Order export format

Excel exports include:

- Order ID
- Date
- Requester
- Team
- Jira ticket
- Rig reference
- Item/kit ID
- Description
- Quantity
- Unit price
- Total price
- Time lead
- Supplier
- Drawing/reference
- Notes

Successful exports are archived automatically in the History tab as **Draft** records. A user must explicitly update the History status to confirm that the order was sent or completed.

## Notes for portability

- No backend is required for v1.
- No database server is required for v1.
- Data is local to each browser profile until a JSON file is imported.
- Uploaded photos are stored inside browser data and backup JSON files, so very large photos can make storage and backups slow.
- For best portability, use compressed `.webp`, `.jpg`, or `.png` images below the app's upload limit.
