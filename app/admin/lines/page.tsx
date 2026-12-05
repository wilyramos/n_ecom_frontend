import { LinesClient } from "./components/lines-client";
import { linesService } from "@/src/services/lines.service";
import { getBrands } from "@/src/services/brands";
import { getCategories } from "@/src/services/categorys";
import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";

export default async function LinesPage() {
    const [linesData, brandsData, categoriesData] = await Promise.all([
        linesService.getAll().catch((err) => {
            console.error("Error fetching lines:", err);
            return [];
        }),
        getBrands().catch((err) => {
            console.error("Error fetching brands:", err);
            return [];
        }),
        getCategories().catch((err) => {
            console.error("Error fetching categories:", err);
            return [];
        }),
    ]);

    return (
        <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
            <LinesClient
                initialData={linesData}
                brands={brandsData}
                categories={categoriesData}
            />
        </AdminPageContainer>
    );
}