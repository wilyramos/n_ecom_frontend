"use client";

import { useState } from "react";
import Image from "next/image";
import Carousel, { type ButtonGroupProps } from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import { ExternalLink } from "lucide-react";
import HeaderReviews from "@/components/ui/Headerreviews";

export const GOOGLE_MAPS_LINK = "https://www.google.com/maps/place/Neoshop+Importaciones/@-12.1138673,-76.9918252,17z/data=!3m1!4b1!4m6!3m5!1s0x9105c7e5102df947:0x3c711f9098ede003!8m2!3d-12.1138673!4d-76.9918252!16s%2Fg%2F11nhlq2d6p";

export interface ReviewCarouselItem {
    id: string;
    name: string;
    text: string;
    /** Texto ya formateado ("hace 2 semanas") */
    date: string;
    stars: number;
    profilePhotoUrl?: string;
}

const avatarPalette = [
    { bg: "bg-brand-silver-border border border-brand-silver", text: "text-brand-charcoal" },
    { bg: "bg-brand-action-muted border border-brand-action/40", text: "text-brand-charcoal" },
    { bg: "bg-brand-silver/20 border border-brand-silver", text: "text-brand-charcoal" },
    { bg: "bg-brand-action/15 border border-brand-action/30", text: "text-brand-charcoal" },
    { bg: "bg-brand-silver-border/60 border border-brand-silver", text: "text-brand-charcoal" },
];

function getInitials(name: string): string {
    return name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

function StarRating({ count = 5 }: { count?: number }) {
    return (
        <div className="flex gap-0.5" aria-label={`${count} de 5 estrellas`}>
            {Array.from({ length: 5 }).map((_, i) => (
                <svg
                    key={i}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill={i < count ? "#FBBC04" : "#E5E7EB"}
                    aria-hidden="true"
                >
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
            ))}
        </div>
    );
}

interface AvatarProps {
    src?: string;
    name: string;
    index: number;
}

function Avatar({ src, name, index }: AvatarProps) {
    const [error, setError] = useState(false);
    const { bg, text } = avatarPalette[index % avatarPalette.length];
    const isValidUrl = src && src.startsWith("https://") && !error;

    if (isValidUrl) {
        return (
            <div className="relative w-10 h-10 shrink-0 rounded-full overflow-hidden ring-2 ring-brand-silver-border">
                <Image
                    src={src}
                    alt={name}
                    fill
                    sizes="40px"
                    className="object-cover"
                    onError={() => setError(true)}
                />
            </div>
        );
    }

    return (
        <div
            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${bg} ${text}`}
        >
            {getInitials(name)}
        </div>
    );
}

const AbsoluteHeaderWrapper = (props: ButtonGroupProps) => (
    <div className="absolute top-0 left-0 right-0 z-20 px-4 md:px-8">
        <HeaderReviews
            {...props}
            title={<>Lo que dicen nuestros clientes</>}
            viewAllHref={GOOGLE_MAPS_LINK}
        />
    </div>
);

function ReviewCard({
    review,
    index,
}: {
    review: ReviewCarouselItem;
    index: number;
}) {
    return (
        <article className="h-full min-h-[230px] bg-background border border-brand-silver-border rounded-2xl p-5 md:p-6 flex flex-col gap-4 shadow-sm transition-shadow duration-300 hover:shadow-md">
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                    <Avatar src={review.profilePhotoUrl} name={review.name} index={index} />
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-brand-charcoal leading-tight truncate max-w-[140px]">
                            {review.name}
                        </p>
                        <p className="text-xs text-brand-gris mt-0.5">{review.date}</p>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                    <a
                        href={GOOGLE_MAPS_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-gris hover:text-brand-charcoal transition-colors"
                        aria-label={`Ver reseñas de Neoshop en Google`}
                    >
                        <ExternalLink size={13} className="text-brand-silver hover:text-brand-charcoal transition-colors" />
                    </a>
                </div>
            </div>

            <StarRating count={review.stars} />

            <p className="text-sm text-brand-charcoal leading-relaxed line-clamp-4 flex-1">
                {review.text}
            </p>
        </article>
    );
}

export default function GoogleReviewsCarousel({ reviews }: { reviews: ReviewCarouselItem[] }) {
    const responsive = {
        desktop: { breakpoint: { max: 3000, min: 1024 }, items: 4 },
        tablet: { breakpoint: { max: 1024, min: 640 }, items: 2 },
        mobile: { breakpoint: { max: 640, min: 0 }, items: 1, partialVisibilityGutter: 30 },
    };

    return (
        <section className="w-full max-w-7xl mx-auto relative pt-12 pb-6 px-4 md:px-8">
            <Carousel
                responsive={responsive}
                infinite
                autoPlay
                autoPlaySpeed={4000}
                arrows={false}
                renderButtonGroupOutside
                customButtonGroup={<AbsoluteHeaderWrapper />}
                itemClass="px-2.5 md:px-3 py-4"
                className="pt-12"
            >
                {reviews.map((review, index) => (
                    <ReviewCard key={review.id} review={review} index={index} />
                ))}
            </Carousel>
        </section>
    );
}