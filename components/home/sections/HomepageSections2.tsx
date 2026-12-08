// File: frontend/components/home/sections/HomepageSections2.tsx

import { SectionResponse } from "@/src/schemas/section.schema";
import SectionRenderer from "./SectionRenderer";

interface HomepageSectionsProps {
    sections: SectionResponse[];
}

export default function HomepageSections2({ sections }: HomepageSectionsProps) {
    return (
        <div className="my-2 md:my-3">
            {sections.map((section) => (
                <SectionRenderer key={section._id} section={section} />
            ))}
        </div>
    );
}
