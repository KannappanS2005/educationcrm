import { MarketingToolsClient } from "@/components/marketing/marketing-tools-client"
import { getPosters } from "@/actions/marketing"

export default async function MarketingToolsPage() {
    const { data: posters } = await getPosters() || { data: [] }

    return <MarketingToolsClient posters={posters as any[]} />
}
