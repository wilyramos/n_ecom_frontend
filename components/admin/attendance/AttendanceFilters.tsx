// File: frontend/components/admin/attendance/AttendanceFilters.tsx
"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, useEffect, useTransition } from "react";
import {
    format,
    parseISO,
    startOfWeek,
    endOfWeek,
    startOfMonth,
    endOfMonth,
    startOfYear,
    endOfYear,
    addDays,
    addMonths,
} from "date-fns";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

import { DateRangePicker, Range, RangeKeyDict, createStaticRanges } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

import { AdminFilterBar } from "@/src/components/admin/layout/admin-filter-bar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { AttendanceQuery } from "@/src/schemas/attendance.schema";

interface AttendanceFiltersProps {
    current: AttendanceQuery & { search?: string };
}

const customStaticRanges = createStaticRanges([
    {
        label: "Hoy",
        range: () => ({
            startDate: new Date(),
            endDate: new Date(),
        }),
    },
    {
        label: "Ayer",
        range: () => ({
            startDate: addDays(new Date(), -1),
            endDate: addDays(new Date(), -1),
        }),
    },
    {
        label: "Esta semana",
        range: () => ({
            startDate: startOfWeek(new Date(), { weekStartsOn: 1 }),
            endDate: endOfWeek(new Date(), { weekStartsOn: 1 }),
        }),
    },
    {
        label: "Última semana",
        range: () => ({
            startDate: startOfWeek(addDays(new Date(), -7), { weekStartsOn: 1 }),
            endDate: endOfWeek(addDays(new Date(), -7), { weekStartsOn: 1 }),
        }),
    },
    {
        label: "Últimos 7 días",
        range: () => ({
            startDate: addDays(new Date(), -6),
            endDate: new Date(),
        }),
    },
    {
        label: "Este mes",
        range: () => ({
            startDate: startOfMonth(new Date()),
            endDate: endOfMonth(new Date()),
        }),
    },
    {
        label: "Último mes",
        range: () => ({
            startDate: startOfMonth(addMonths(new Date(), -1)),
            endDate: endOfMonth(addMonths(new Date(), -1)),
        }),
    },
    {
        label: "Últimos 30 días",
        range: () => ({
            startDate: addDays(new Date(), -29),
            endDate: new Date(),
        }),
    },
    {
        label: "Este año",
        range: () => ({
            startDate: startOfYear(new Date()),
            endDate: endOfYear(new Date()),
        }),
    },
]);

export default function AttendanceFilters({ current }: AttendanceFiltersProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [, startTransition] = useTransition();

    const [startDate, setStartDate] = useState<Date | undefined>(
        current.startDate ? parseISO(current.startDate) : undefined
    );
    const [endDate, setEndDate] = useState<Date | undefined>(
        current.endDate ? parseISO(current.endDate) : undefined
    );
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkWidth = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkWidth();
        window.addEventListener("resize", checkWidth);
        return () => window.removeEventListener("resize", checkWidth);
    }, []);

    useEffect(() => {
        const currentStartStr = startDate ? format(startDate, "yyyy-MM-dd") : undefined;
        if (current.startDate !== currentStartStr) {
            setStartDate(current.startDate ? parseISO(current.startDate) : undefined);
        }
        const currentEndStr = endDate ? format(endDate, "yyyy-MM-dd") : undefined;
        if (current.endDate !== currentEndStr) {
            setEndDate(current.endDate ? parseISO(current.endDate) : undefined);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [current.startDate, current.endDate]);

    const rangeState: Range = {
        startDate: startDate || new Date(),
        endDate: endDate || new Date(),
        key: "selection",
    };

    const isInvalidRange = startDate && endDate && startDate > endDate;

    const pushUpdate = (
        newStart: Date | undefined,
        newEnd: Date | undefined,
        textSearch: string
    ) => {
        if (newStart && newEnd && newStart > newEnd) return;

        const params = new URLSearchParams(searchParams.toString());

        if (newStart) params.set("startDate", format(newStart, "yyyy-MM-dd"));
        else params.delete("startDate");

        if (newEnd) params.set("endDate", format(newEnd, "yyyy-MM-dd"));
        else params.delete("endDate");

        if (textSearch.trim()) params.set("search", textSearch.trim());
        else params.delete("search");

        params.set("page", "1");

        startTransition(() => {
            router.push(`${pathname}?${params.toString()}`, { scroll: false });
        });
    };

    const handleSelectRange = (rangesByKey: RangeKeyDict) => {
        const selection = rangesByKey.selection;
        if (!selection) return;

        setStartDate(selection.startDate);
        setEndDate(selection.endDate);
        pushUpdate(selection.startDate, selection.endDate, current.search ?? "");
    };

    const handleClear = () => {
        setStartDate(undefined);
        setEndDate(undefined);
        setIsPopoverOpen(false);
        startTransition(() => {
            router.push(pathname, { scroll: false });
        });
    };

    const hasActiveFilters = Boolean(
        current.startDate || current.endDate || current.search || isInvalidRange
    );

    const activeFilterCount = [
        current.startDate || current.endDate,
        current.search,
    ].filter(Boolean).length;

    return (
        <div className="space-y-2">
            <AdminFilterBar
                searchPlaceholder="Buscar por colaborador, correo o documento..."
                searchValue={current.search ?? ""}
                onSearchChange={(value) => pushUpdate(startDate, endDate, value)}
                activeCount={activeFilterCount}
                onReset={hasActiveFilters ? handleClear : undefined}
                onRefresh={() => startTransition(() => router.refresh())}
                filters={
                    <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                        <PopoverTrigger asChild>
                            <button
                                type="button"
                                className={cn(
                                    "inline-flex items-center gap-1.5 h-7 px-2.5 border border-zinc-200 rounded-lg text-[11px] font-medium text-zinc-700 bg-white hover:bg-zinc-50 transition-colors cursor-pointer whitespace-nowrap",
                                    !startDate && "text-zinc-400",
                                    isInvalidRange && "border-rose-300 bg-rose-50 text-rose-700"
                                )}
                            >
                                <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                                {startDate ? (
                                    endDate ? (
                                        <span>
                                            {format(startDate, "dd/MM/yyyy")} - {format(endDate, "dd/MM/yyyy")}
                                        </span>
                                    ) : (
                                        <span>Desde: {format(startDate, "dd/MM/yyyy")}</span>
                                    )
                                ) : (
                                    <span>Rango de fechas</span>
                                )}
                            </button>
                        </PopoverTrigger>
                        <PopoverContent
                            className="w-auto p-0 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50 max-w-[95vw] max-h-[85vh] overflow-y-auto"
                            align="start"
                        >
                            <DateRangePicker
                                ranges={[rangeState]}
                                onChange={handleSelectRange}
                                months={isMobile ? 1 : 2}
                                direction={isMobile ? "vertical" : "horizontal"}
                                locale={es}
                                moveRangeOnFirstSelection={false}
                                staticRanges={customStaticRanges}
                                inputRanges={[]}
                                rangeColors={["#0f172a"]}
                            />
                        </PopoverContent>
                    </Popover>
                }
            />

            {isInvalidRange && (
                <div className="flex items-center gap-2 text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>La fecha inicial no puede superar a la fecha final.</span>
                </div>
            )}
        </div>
    );
}