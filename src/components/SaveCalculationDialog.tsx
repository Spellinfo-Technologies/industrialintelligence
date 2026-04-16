import { useState } from "react";
import { motion } from "framer-motion";
import { Save, X, Star, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const saveSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  notes: z.string().max(500, "Notes must be less than 500 characters").optional(),
});

type SaveFormData = z.infer<typeof saveSchema>;

interface SaveCalculationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (name: string, notes?: string) => Promise<{ success: boolean }>;
  isLoading?: boolean;
}

const SaveCalculationDialog = ({
  open,
  onOpenChange,
  onSave,
  isLoading = false,
}: SaveCalculationDialogProps) => {
  const form = useForm<SaveFormData>({
    resolver: zodResolver(saveSchema),
    defaultValues: { name: "", notes: "" },
  });

  const handleSubmit = async (data: SaveFormData) => {
    const result = await onSave(data.name, data.notes);
    if (result.success) {
      form.reset();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-neural-gold/20 max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Save className="w-5 h-5 text-neural-gold" />
            Save Calculation
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Save your calculation to access it later from any device.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Calculation Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g., Q4 Production Line Analysis"
                      className="bg-muted/50 border-border/50 focus:border-neural-gold"
                    />
                  </FormControl>
                  <FormMessage className="text-signal-red text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Notes (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Add any notes or context..."
                      className="bg-muted/50 border-border/50 focus:border-neural-gold resize-none"
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage className="text-signal-red text-xs" />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="text-muted-foreground"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="gold"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default SaveCalculationDialog;
