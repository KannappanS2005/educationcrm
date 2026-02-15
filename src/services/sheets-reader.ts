import { google } from "googleapis";
import path from "path";
import { SheetRow } from "./sync-service";

export async function fetchSheetRows(spreadsheetId: string): Promise<SheetRow[]> {
    try {
        // 1. Auth
        const auth = new google.auth.GoogleAuth({
            keyFile: path.join(process.cwd(), "service-account.json"), // User placed it here
            scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
        });

        const sheets = google.sheets({ version: "v4", auth });

        // 2. Get the actual sheet name (don't assume "Sheet1")
        const metadata = await sheets.spreadsheets.get({ spreadsheetId });
        const firstSheetName = metadata.data.sheets?.[0]?.properties?.title || "Sheet1";

        // 3. Read from the first sheet
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId,
            range: `${firstSheetName}!A:Z`, // Reads all columns/rows from first sheet
        });

        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            return [];
        }

        // 4. Convert Array of Arrays to Array of Objects
        // IMPORTANT: Trim header names to handle trailing/leading spaces
        const headers = rows[0].map((h: string) => h.trim()); // First row is headers
        const data = rows.slice(1); // Rest are data

        const formattedRows: SheetRow[] = data.map((row) => {
            const rowObject: any = {};
            headers.forEach((header: string, index: number) => {
                rowObject[header] = row[index] || "";
            });
            return rowObject as SheetRow;
        });

        return formattedRows;

    } catch (error: any) {
        console.error("Google Sheets API Error:", error);
        throw new Error(error.message || "Failed to fetch rows from Google Sheets");
    }
}
