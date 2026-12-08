//File: frontend/app/admin/sections/new/page.tsx

import { AdminPageContainer } from "@/src/components/admin/layout/admin-page-container";
import NewSectionClient from "@/components/admin/sections/NewSectionClient";

export default function NewSectionPage() {
    return (
        <AdminPageContainer maxWidth="default" padding="default" spacing="compact">
            <NewSectionClient />
        </AdminPageContainer>
    );
}