import { useState, useCallback, useMemo } from 'react';
import { z, ZodSchema } from 'zod';
import { formatZodErrors } from '@/lib/validations';

interface UseFormOptions<T extends ZodSchema> {
    schema: T;
    initialValues: z.infer<T>;
    onSubmit: (data: z.infer<T>) => Promise<void> | void;
}

interface UseFormReturn<T extends ZodSchema> {
    values: z.infer<T>;
    errors: Record<string, string>;
    touched: Record<string, boolean>;
    isSubmitting: boolean;
    isDirty: boolean;
    isValid: boolean;

    // Actions
    handleChange: (field: keyof z.infer<T>, value: any) => void;
    handleBlur: (field: keyof z.infer<T>) => void;
    handleSubmit: (e?: React.FormEvent) => Promise<void>;
    setFieldValue: (field: keyof z.infer<T>, value: any) => void;
    setFieldError: (field: keyof z.infer<T>, error: string) => void;
    setValues: (values: Partial<z.infer<T>>) => void;
    reset: (newValues?: z.infer<T>) => void;
    validate: () => boolean;
    validateField: (field: keyof z.infer<T>) => boolean;
}

export function useForm<T extends ZodSchema>({
    schema,
    initialValues,
    onSubmit,
}: UseFormOptions<T>): UseFormReturn<T> {
    const [values, setValuesState] = useState<z.infer<T>>(initialValues);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [originalValues] = useState(initialValues);

    // Check if form has been modified
    const isDirty = useMemo(() => {
        return JSON.stringify(values) !== JSON.stringify(originalValues);
    }, [values, originalValues]);

    // Validate entire form
    const validate = useCallback((): boolean => {
        const result = schema.safeParse(values);
        if (result.success) {
            setErrors({});
            return true;
        }
        setErrors(formatZodErrors(result.error));
        return false;
    }, [schema, values]);

    // Validate single field
    const validateField = useCallback((field: keyof z.infer<T>): boolean => {
        const result = schema.safeParse(values);
        if (result.success) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field as string];
                return next;
            });
            return true;
        }

        const fieldErrors = result.error.errors.filter(
            (e) => e.path[0] === field
        );

        if (fieldErrors.length === 0) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field as string];
                return next;
            });
            return true;
        }

        setErrors((prev) => ({
            ...prev,
            [field as string]: fieldErrors[0].message,
        }));
        return false;
    }, [schema, values]);

    // Check if form is valid (no errors)
    const isValid = useMemo(() => Object.keys(errors).length === 0, [errors]);

    // Handle field change
    const handleChange = useCallback((field: keyof z.infer<T>, value: any) => {
        setValuesState((prev) => ({ ...prev, [field]: value }));
        // Clear error on change
        setErrors((prev) => {
            const next = { ...prev };
            delete next[field as string];
            return next;
        });
    }, []);

    // Handle field blur - validate on blur
    const handleBlur = useCallback((field: keyof z.infer<T>) => {
        setTouched((prev) => ({ ...prev, [field as string]: true }));
        validateField(field);
    }, [validateField]);

    // Set field value (alias for handleChange)
    const setFieldValue = useCallback((field: keyof z.infer<T>, value: any) => {
        handleChange(field, value);
    }, [handleChange]);

    // Manually set field error
    const setFieldError = useCallback((field: keyof z.infer<T>, error: string) => {
        setErrors((prev) => ({ ...prev, [field as string]: error }));
    }, []);

    // Set multiple values at once
    const setValues = useCallback((newValues: Partial<z.infer<T>>) => {
        setValuesState((prev) => ({ ...prev, ...newValues }));
    }, []);

    // Reset form
    const reset = useCallback((newValues?: z.infer<T>) => {
        setValuesState(newValues || initialValues);
        setErrors({});
        setTouched({});
    }, [initialValues]);

    // Handle form submission
    const handleSubmit = useCallback(async (e?: React.FormEvent) => {
        e?.preventDefault();

        // Mark all fields as touched
        const allTouched: Record<string, boolean> = {};
        Object.keys(values as object).forEach((key) => {
            allTouched[key] = true;
        });
        setTouched(allTouched);

        // Validate
        if (!validate()) {
            return;
        }

        // Submit
        setIsSubmitting(true);
        try {
            await onSubmit(values);
        } finally {
            setIsSubmitting(false);
        }
    }, [values, validate, onSubmit]);

    return {
        values,
        errors,
        touched,
        isSubmitting,
        isDirty,
        isValid,
        handleChange,
        handleBlur,
        handleSubmit,
        setFieldValue,
        setFieldError,
        setValues,
        reset,
        validate,
        validateField,
    };
}

export default useForm;
