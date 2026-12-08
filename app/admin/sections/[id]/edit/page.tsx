//File: frontend/app/admin/sections/[id]/edit/page.tsx

import { getSectionById } from "@/src/services/section-service";
import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";
import EditSectionClient from "@/components/admin/sections/EditSectionClient";
import { notFound } from "next/navigation";

interface EditPageProps {
    params: Promise<{ id: string }>;
}

export default async function EditSectionPage({ params }: EditPageProps) {
    const { id } = await params;
    
    let sectionData;
    try {
        sectionData = await getSectionById(id);
    } catch {
        return notFound();
    }

    return (
        <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
            <EditSectionClient sectionData={sectionData} />
        </AdminPageContainer>
    );
}