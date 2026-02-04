import { NextResponse } from "next/server";
import { fetchSheetRows } from "@/services/sheets-reader";
import { syncLeads } from "@/services/sync-service";

export async function POST() {
    try {
        // 1. Fetch
        const rows = await fetchSheetRows("1KfkBdcpLPMDxNiJegtQtQH5KK2Ebfq_iOHW36VDDjmE");

        // 2. Sync
        const result = await syncLeads(rows, undefined); // System triggered

        return NextResponse.json({ success: true, result });
    } catch (error: any) {
        console.error("SYNC API ERROR DETAILED:", error);
        return NextResponse.json({
            success: false,
            error: error.message || "Sync Failed",
            details: JSON.stringify(error)
        }, { status: 500 });
    }
}
