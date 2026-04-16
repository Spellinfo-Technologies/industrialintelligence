import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChevronUp,
    ChevronDown,
    ChevronsUpDown,
    Search,
    Filter,
    X,
    ChevronLeft,
    ChevronRight,
    Download,
    Upload,
    Plus,
    Eye,
    Edit,
    Trash2,
    MoreHorizontal,
    Check,
    FileSpreadsheet,
    FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import GlassCard from "@/components/animations/GlassCard";

// Types
export interface Column<T> {
    id: string;
    header: string;
    accessor: keyof T | ((row: T) => React.ReactNode);
    sortable?: boolean;
    filterable?: boolean;
    width?: string;
    cell?: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    title?: string;
    subtitle?: string;
    onAdd?: () => void;
    onEdit?: (row: T) => void;
    onView?: (row: T) => void;
    onDelete?: (row: T) => void;
    onImport?: () => void;
    onExport?: () => void;
    customActions?: (row: T) => React.ReactNode;
    loading?: boolean;
    searchable?: boolean;
    selectable?: boolean;
    pageSize?: number;
    pageSizeOptions?: number[];
}

type SortDirection = "asc" | "desc" | null;

interface SortState {
    column: string | null;
    direction: SortDirection;
}

interface FilterState {
    [key: string]: string[];
}

export function DataTable<T extends { id?: string | number }>({
    data,
    columns,
    title,
    subtitle,
    onAdd,
    onEdit,
    onView,
    onDelete,
    onImport,
    onExport,
    customActions,
    loading = false,
    searchable = true,
    selectable = false,
    pageSize: initialPageSize = 50,
    pageSizeOptions = [50, 100, 200, 500],
}: DataTableProps<T>) {
    // State
    const [globalSearch, setGlobalSearch] = useState("");
    const [sort, setSort] = useState<SortState>({ column: null, direction: null });
    const [filters, setFilters] = useState<FilterState>({});
    const [activeFilter, setActiveFilter] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(initialPageSize);
    const [selectedRows, setSelectedRows] = useState<Set<string | number>>(new Set());

    // Get cell value
    const getCellValue = (row: T, column: Column<T>): any => {
        if (typeof column.accessor === "function") {
            return column.accessor(row);
        }
        return row[column.accessor as keyof T];
    };

    // Get unique values for filter
    const getFilterOptions = (columnId: string): string[] => {
        const column = columns.find((c) => c.id === columnId);
        if (!column) return [];

        const values = new Set<string>();
        data.forEach((row) => {
            const value = getCellValue(row, column);
            if (value !== null && value !== undefined) {
                values.add(String(value));
            }
        });
        return Array.from(values).sort();
    };

    // Filtered and sorted data
    const processedData = useMemo(() => {
        let result = [...data];

        // Global search
        if (globalSearch) {
            const searchLower = globalSearch.toLowerCase();
            result = result.filter((row) =>
                columns.some((column) => {
                    const value = getCellValue(row, column);
                    return value !== null && value !== undefined && String(value).toLowerCase().includes(searchLower);
                })
            );
        }

        // Column filters
        Object.entries(filters).forEach(([columnId, selectedValues]) => {
            if (selectedValues.length > 0) {
                const column = columns.find((c) => c.id === columnId);
                if (column) {
                    result = result.filter((row) => {
                        const value = String(getCellValue(row, column));
                        return selectedValues.includes(value);
                    });
                }
            }
        });

        // Sorting
        if (sort.column && sort.direction) {
            const column = columns.find((c) => c.id === sort.column);
            if (column) {
                result.sort((a, b) => {
                    const aVal = getCellValue(a, column);
                    const bVal = getCellValue(b, column);

                    if (aVal === bVal) return 0;
                    if (aVal === null || aVal === undefined) return 1;
                    if (bVal === null || bVal === undefined) return -1;

                    const comparison = aVal < bVal ? -1 : 1;
                    return sort.direction === "asc" ? comparison : -comparison;
                });
            }
        }

        return result;
    }, [data, globalSearch, filters, sort, columns]);

    // Pagination
    const totalPages = Math.ceil(processedData.length / pageSize);
    const paginatedData = processedData.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    // Handlers
    const handleSort = (columnId: string) => {
        setSort((prev) => {
            if (prev.column !== columnId) {
                return { column: columnId, direction: "asc" };
            }
            if (prev.direction === "asc") {
                return { column: columnId, direction: "desc" };
            }
            return { column: null, direction: null };
        });
    };

    const handleFilter = (columnId: string, values: string[]) => {
        setFilters((prev) => ({
            ...prev,
            [columnId]: values,
        }));
        setCurrentPage(1);
    };

    const toggleFilterValue = (columnId: string, value: string) => {
        setFilters((prev) => {
            const current = prev[columnId] || [];
            const isSelected = current.includes(value);
            return {
                ...prev,
                [columnId]: isSelected
                    ? current.filter((v) => v !== value)
                    : [...current, value],
            };
        });
        setCurrentPage(1);
    };

    const clearFilter = (columnId: string) => {
        setFilters((prev) => {
            const newFilters = { ...prev };
            delete newFilters[columnId];
            return newFilters;
        });
    };

    const selectAll = () => {
        if (selectedRows.size === paginatedData.length) {
            setSelectedRows(new Set());
        } else {
            setSelectedRows(new Set(paginatedData.map((row) => row.id!)));
        }
    };

    const toggleRowSelection = (id: string | number) => {
        setSelectedRows((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    // Render sort icon
    const SortIcon = ({ columnId }: { columnId: string }) => {
        if (sort.column !== columnId) {
            return <ChevronsUpDown className="w-3.5 h-3.5 text-muted-foreground/50" />;
        }
        return sort.direction === "asc" ? (
            <ChevronUp className="w-3.5 h-3.5 text-neural-gold" />
        ) : (
            <ChevronDown className="w-3.5 h-3.5 text-neural-gold" />
        );
    };

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    {title && <h2 className="text-xl font-bold text-foreground">{title}</h2>}
                    {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                    {/* Search */}
                    {searchable && (
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Search..."
                                value={globalSearch}
                                onChange={(e) => {
                                    setGlobalSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="pl-10 w-64"
                            />
                        </div>
                    )}

                    {/* Actions */}
                    {onImport && (
                        <Button variant="outline" className="border-neural-gold/30" onClick={onImport}>
                            <Upload className="w-4 h-4 mr-2" />
                            Import
                        </Button>
                    )}
                    {onExport && (
                        <Button variant="outline" className="border-neural-gold/30" onClick={onExport}>
                            <Download className="w-4 h-4 mr-2" />
                            Export
                        </Button>
                    )}
                    {onAdd && (
                        <Button variant="gold" onClick={onAdd}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add New
                        </Button>
                    )}
                </div>
            </div>

            {/* Active Filters */}
            {Object.keys(filters).length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-muted-foreground">Active filters:</span>
                    {Object.entries(filters).map(([columnId, values]) => {
                        if (values.length === 0) return null;
                        const column = columns.find((c) => c.id === columnId);
                        return (
                            <div
                                key={columnId}
                                className="flex items-center gap-1 px-2 py-1 rounded-full bg-neural-gold/20 text-neural-gold text-xs"
                            >
                                <span>{column?.header}: {values.length}</span>
                                <button onClick={() => clearFilter(columnId)}>
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        );
                    })}
                    <button
                        className="text-xs text-muted-foreground hover:text-foreground"
                        onClick={() => setFilters({})}
                    >
                        Clear all
                    </button>
                </div>
            )}

            {/* Table */}
            <GlassCard variant="default" className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border/30 bg-arc-black/50">
                                {/* Checkbox column */}
                                {selectable && (
                                    <th className="w-10 p-3 text-left">
                                        <input
                                            type="checkbox"
                                            checked={selectedRows.size === paginatedData.length && paginatedData.length > 0}
                                            onChange={selectAll}
                                            className="rounded border-border"
                                        />
                                    </th>
                                )}

                                {/* Data columns */}
                                {columns.map((column) => (
                                    <th
                                        key={column.id}
                                        className="p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                                        style={{ width: column.width }}
                                    >
                                        <div className="flex items-center gap-2">
                                            {column.sortable !== false ? (
                                                <button
                                                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                                                    onClick={() => handleSort(column.id)}
                                                >
                                                    {column.header}
                                                    <SortIcon columnId={column.id} />
                                                </button>
                                            ) : (
                                                column.header
                                            )}

                                            {/* Filter button */}
                                            {column.filterable !== false && (
                                                <button
                                                    className={`p-1 rounded hover:bg-neural-gold/20 transition-colors ${(filters[column.id]?.length || 0) > 0 ? "text-neural-gold" : "text-muted-foreground"
                                                        }`}
                                                    onClick={() => setActiveFilter(activeFilter === column.id ? null : column.id)}
                                                >
                                                    <Filter className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>

                                        {/* Filter dropdown */}
                                        <AnimatePresence>
                                            {activeFilter === column.id && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    className="absolute z-50 mt-2 p-3 rounded-lg bg-card border border-border shadow-xl min-w-48 max-h-64 overflow-y-auto"
                                                >
                                                    <div className="space-y-2">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <span className="text-xs font-semibold text-foreground">Filter by {column.header}</span>
                                                            <button onClick={() => setActiveFilter(null)}>
                                                                <X className="w-4 h-4 text-muted-foreground" />
                                                            </button>
                                                        </div>
                                                        {getFilterOptions(column.id).slice(0, 20).map((value) => (
                                                            <label key={value} className="flex items-center gap-2 cursor-pointer">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={(filters[column.id] || []).includes(value)}
                                                                    onChange={() => toggleFilterValue(column.id, value)}
                                                                    className="rounded border-border"
                                                                />
                                                                <span className="text-xs text-foreground truncate">{value}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </th>
                                ))}

                                {/* Actions column */}
                                {(onView || onEdit || onDelete || customActions) && (
                                    <th className="p-3 text-right text-xs font-semibold text-muted-foreground uppercase">
                                        Actions
                                    </th>
                                )}
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={columns.length + (selectable ? 1 : 0) + (onView || onEdit || onDelete ? 1 : 0)} className="p-8 text-center">
                                        <div className="flex items-center justify-center gap-2 text-muted-foreground">
                                            <div className="w-5 h-5 border-2 border-neural-gold/30 border-t-neural-gold rounded-full animate-spin" />
                                            Loading...
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedData.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length + (selectable ? 1 : 0) + (onView || onEdit || onDelete ? 1 : 0)} className="p-8 text-center text-muted-foreground">
                                        No data found
                                    </td>
                                </tr>
                            ) : (
                                paginatedData.map((row, rowIndex) => (
                                    <motion.tr
                                        key={row.id || rowIndex}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: rowIndex * 0.02 }}
                                        className={`border-b border-border/20 hover:bg-neural-gold/5 transition-colors ${selectedRows.has(row.id!) ? "bg-neural-gold/10" : ""
                                            }`}
                                    >
                                        {selectable && (
                                            <td className="p-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRows.has(row.id!)}
                                                    onChange={() => toggleRowSelection(row.id!)}
                                                    className="rounded border-border"
                                                />
                                            </td>
                                        )}

                                        {columns.map((column) => (
                                            <td key={column.id} className="p-3 text-foreground">
                                                {column.cell ? column.cell(row) : getCellValue(row, column)}
                                            </td>
                                        ))}

                                        {(onView || onEdit || onDelete || customActions) && (
                                            <td className="p-3 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    {customActions && customActions(row)}
                                                    {onView && (
                                                        <button
                                                            onClick={() => onView(row)}
                                                            className="p-1.5 rounded hover:bg-blue-500/20 text-blue-400 transition-colors"
                                                            title="View"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                    {onEdit && (
                                                        <button
                                                            onClick={() => onEdit(row)}
                                                            className="p-1.5 rounded hover:bg-neural-gold/20 text-neural-gold transition-colors"
                                                            title="Edit"
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                    {onDelete && (
                                                        <button
                                                            onClick={() => onDelete(row)}
                                                            className="p-1.5 rounded hover:bg-signal-red/20 text-signal-red transition-colors"
                                                            title="Delete"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        )}
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between p-4 border-t border-border/30">
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">
                            Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, processedData.length)} of {processedData.length}
                        </span>
                        <select
                            value={pageSize}
                            onChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                            className="h-8 px-2 rounded bg-background border border-input text-xs"
                        >
                            {pageSizeOptions.map((size) => (
                                <option key={size} value={size}>{size} per page</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1}
                            className="p-1.5 rounded hover:bg-neural-gold/20 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft className="w-4 h-4" />
                            <ChevronLeft className="w-4 h-4 -ml-2" />
                        </button>
                        <button
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-1.5 rounded hover:bg-neural-gold/20 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>

                        <span className="px-3 py-1 text-sm text-foreground">
                            Page {currentPage} of {totalPages || 1}
                        </span>

                        <button
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-1.5 rounded hover:bg-neural-gold/20 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setCurrentPage(totalPages)}
                            disabled={currentPage === totalPages}
                            className="p-1.5 rounded hover:bg-neural-gold/20 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChevronRight className="w-4 h-4" />
                            <ChevronRight className="w-4 h-4 -ml-2" />
                        </button>
                    </div>
                </div>
            </GlassCard>
        </div>
    );
}

export default DataTable;
