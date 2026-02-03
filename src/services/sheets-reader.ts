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

        // 2. Read specific range (Assuming Sheet1!A1:Z by default)
        // We read the first sheet's data
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId,
            range: "Sheet1!A:Z", // Reads all columns/rows
        });

        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            return [];
        }

        // 3. Convert Array of Arrays to Array of Objects
        const headers = rows[0]; // First row is headers
        const data = rows.slice(1); // Rest are data

        const formattedRows: SheetRow[] = data.map((row) => {
            const rowObject: any = {};
            headers.forEach((header: string, index: number) => {
                rowObject[header] = row[index] || "";
            });
            return rowObject as SheetRow;
        });

        return formattedRows;

    } catch (error) {
        console.error("Google Sheets API Error:", error);
        throw new Error("Failed to fetch rows from Google Sheets");
    }
}
