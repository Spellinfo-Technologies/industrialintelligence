import React, { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Upload,
    File,
    FileText,
    FileImage,
    FileSpreadsheet,
    X,
    Download,
    Eye,
    Trash2,
    CheckSquare,
    Square,
    Grid,
    List,
    CloudUpload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/animations/GlassCard";

export interface FileItem {
    id: string;
    name: string;
    url: string;
    type: string;
    size: number;
    uploadedAt?: string;
}

export interface FileManagerProps {
    files: FileItem[];
    onUpload: (files: File[]) => void;
    onDelete: (fileId: string) => void;
    onDeleteMultiple?: (fileIds: string[]) => void;
    onPreview?: (file: FileItem) => void;
    onDownload?: (file: FileItem) => void;
    isUploading?: boolean;
    maxFileSize?: number; // in MB
    acceptedTypes?: string[];
}

// Get file icon based on type
const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return FileImage;
    if (type.includes("spreadsheet") || type.includes("excel") || type.includes("csv")) return FileSpreadsheet;
    if (type.includes("pdf") || type.includes("document") || type.includes("word")) return FileText;
    return File;
};

// Format file size
const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export function FileManager({
    files,
    onUpload,
    onDelete,
    onDeleteMultiple,
    onPreview,
    onDownload,
    isUploading = false,
    maxFileSize = 10,
    acceptedTypes = [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".jpg", ".jpeg", ".png", ".gif", ".txt", ".csv"],
}: FileManagerProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
    const [viewMode, setViewMode] = useState<"grid" | "list">("list");
    const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Handle drag events
    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            const droppedFiles = Array.from(e.dataTransfer.files);
            onUpload(droppedFiles);
        },
        [onUpload]
    );

    // Handle file input change
    const handleFileInput = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const selectedFiles = e.target.files;
            if (selectedFiles) {
                onUpload(Array.from(selectedFiles));
            }
            // Reset input
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        },
        [onUpload]
    );

    // Selection handlers
    const toggleSelectAll = () => {
        if (selectedFiles.size === files.length) {
            setSelectedFiles(new Set());
        } else {
            setSelectedFiles(new Set(files.map((f) => f.id)));
        }
    };

    const toggleSelectFile = (fileId: string) => {
        setSelectedFiles((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(fileId)) {
                newSet.delete(fileId);
            } else {
                newSet.add(fileId);
            }
            return newSet;
        });
    };

    const deleteSelected = () => {
        if (onDeleteMultiple) {
            onDeleteMultiple(Array.from(selectedFiles));
        } else {
            selectedFiles.forEach((id) => onDelete(id));
        }
        setSelectedFiles(new Set());
    };

    // Preview handler
    const handlePreview = (file: FileItem) => {
        if (file.type.startsWith("image/") || file.type.includes("pdf")) {
            setPreviewFile(file);
        } else if (onPreview) {
            onPreview(file);
        }
    };

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h6 className="font-semibold text-foreground">File Management</h6>
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleSelectAll}
                        className="text-xs"
                    >
                        <CheckSquare className="w-4 h-4 mr-1" />
                        {selectedFiles.size === files.length ? "Deselect All" : "Select All"}
                    </Button>
                    {selectedFiles.size > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={deleteSelected}
                            className="text-xs text-signal-red hover:text-signal-red hover:bg-signal-red/10"
                        >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Delete ({selectedFiles.size})
                        </Button>
                    )}
                    <div className="flex items-center border border-border rounded-lg overflow-hidden">
                        <button
                            onClick={() => setViewMode("grid")}
                            className={`p-1.5 ${viewMode === "grid" ? "bg-neural-gold/20 text-neural-gold" : "text-muted-foreground"}`}
                        >
                            <Grid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            className={`p-1.5 ${viewMode === "list" ? "bg-neural-gold/20 text-neural-gold" : "text-muted-foreground"}`}
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Drop Zone */}
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative rounded-xl border-2 border-dashed p-8 text-center transition-all ${isDragging
                        ? "border-neural-gold bg-neural-gold/10"
                        : "border-border/50 bg-muted/20 hover:border-border hover:bg-muted/30"
                    }`}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept={acceptedTypes.join(",")}
                    onChange={handleFileInput}
                    className="hidden"
                />

                <CloudUpload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? "text-neural-gold" : "text-muted-foreground"}`} />
                <h5 className="font-semibold text-foreground mb-1">Drag & Drop Files Here</h5>
                <p className="text-sm text-muted-foreground mb-3">or</p>
                <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="border-neural-gold/30"
                >
                    {isUploading ? (
                        <>
                            <div className="w-4 h-4 mr-2 border-2 border-neural-gold/30 border-t-neural-gold rounded-full animate-spin" />
                            Uploading...
                        </>
                    ) : (
                        <>
                            <Upload className="w-4 h-4 mr-2" />
                            Browse Files
                        </>
                    )}
                </Button>
                <p className="text-xs text-muted-foreground mt-3">
                    Supported: {acceptedTypes.join(", ")} (Max: {maxFileSize}MB)
                </p>
            </div>

            {/* File List */}
            {files.length > 0 && (
                <div className={viewMode === "grid" ? "grid grid-cols-2 md:grid-cols-4 gap-3" : "space-y-2"}>
                    {files.map((file) => {
                        const FileIcon = getFileIcon(file.type);
                        const isSelected = selectedFiles.has(file.id);
                        const isImage = file.type.startsWith("image/");

                        return (
                            <motion.div
                                key={file.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className={`group relative rounded-lg border transition-all ${isSelected
                                        ? "border-neural-gold bg-neural-gold/10"
                                        : "border-border/30 bg-card hover:border-border"
                                    } ${viewMode === "grid" ? "p-3" : "p-3 flex items-center gap-3"}`}
                            >
                                {/* Checkbox */}
                                <button
                                    onClick={() => toggleSelectFile(file.id)}
                                    className="absolute top-2 left-2 z-10"
                                >
                                    {isSelected ? (
                                        <CheckSquare className="w-4 h-4 text-neural-gold" />
                                    ) : (
                                        <Square className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                                    )}
                                </button>

                                {viewMode === "grid" ? (
                                    <>
                                        {/* Grid view */}
                                        <div className="flex flex-col items-center text-center">
                                            {isImage ? (
                                                <img
                                                    src={file.url}
                                                    alt={file.name}
                                                    className="w-16 h-16 object-cover rounded-lg mb-2"
                                                />
                                            ) : (
                                                <FileIcon className="w-12 h-12 text-muted-foreground mb-2" />
                                            )}
                                            <span className="text-xs font-medium text-foreground truncate w-full">
                                                {file.name}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {formatFileSize(file.size)}
                                            </span>
                                        </div>

                                        {/* Actions */}
                                        <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {(isImage || file.type.includes("pdf")) && (
                                                <button
                                                    onClick={() => handlePreview(file)}
                                                    className="p-1 rounded bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
                                                >
                                                    <Eye className="w-3 h-3" />
                                                </button>
                                            )}
                                            {onDownload && (
                                                <button
                                                    onClick={() => onDownload(file)}
                                                    className="p-1 rounded bg-green-500/20 text-green-400 hover:bg-green-500/30"
                                                >
                                                    <Download className="w-3 h-3" />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => onDelete(file.id)}
                                                className="p-1 rounded bg-signal-red/20 text-signal-red hover:bg-signal-red/30"
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        {/* List view */}
                                        <div className="flex-shrink-0 ml-6">
                                            {isImage ? (
                                                <img
                                                    src={file.url}
                                                    alt={file.name}
                                                    className="w-10 h-10 object-cover rounded"
                                                />
                                            ) : (
                                                <FileIcon className="w-10 h-10 text-muted-foreground" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                                            <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            {(isImage || file.type.includes("pdf")) && (
                                                <button
                                                    onClick={() => handlePreview(file)}
                                                    className="p-1.5 rounded hover:bg-blue-500/20 text-blue-400"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            )}
                                            {onDownload && (
                                                <button
                                                    onClick={() => onDownload(file)}
                                                    className="p-1.5 rounded hover:bg-green-500/20 text-green-400"
                                                >
                                                    <Download className="w-4 h-4" />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => onDelete(file.id)}
                                                className="p-1.5 rounded hover:bg-signal-red/20 text-signal-red"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Preview Modal */}
            <AnimatePresence>
                {previewFile && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/80 z-50"
                            onClick={() => setPreviewFile(null)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="fixed inset-4 z-50 flex items-center justify-center p-8"
                        >
                            <div className="relative max-w-4xl max-h-full bg-card rounded-xl overflow-hidden border border-border">
                                <div className="flex items-center justify-between p-4 border-b border-border">
                                    <h5 className="font-semibold text-foreground truncate">{previewFile.name}</h5>
                                    <button onClick={() => setPreviewFile(null)}>
                                        <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                                    </button>
                                </div>
                                <div className="p-4 max-h-[70vh] overflow-auto">
                                    {previewFile.type.startsWith("image/") ? (
                                        <img src={previewFile.url} alt={previewFile.name} className="max-w-full h-auto" />
                                    ) : previewFile.type.includes("pdf") ? (
                                        <iframe src={previewFile.url} className="w-full h-[60vh]" title={previewFile.name} />
                                    ) : null}
                                </div>
                                <div className="flex items-center justify-end gap-2 p-4 border-t border-border">
                                    {onDownload && (
                                        <Button variant="outline" onClick={() => onDownload(previewFile)}>
                                            <Download className="w-4 h-4 mr-2" />
                                            Download
                                        </Button>
                                    )}
                                    <Button variant="ghost" onClick={() => setPreviewFile(null)}>
                                        Close
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

export default FileManager;
