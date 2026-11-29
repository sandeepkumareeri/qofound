"use client";

import * as React from "react";
import {
  Controller,
  FormProvider,
  useFormContext,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

type FormProps = {
  children?: React.ReactNode;
} & Record<string, any>;

function Form({ children, form, ...props }: FormProps & { form?: any }) {
  // Accepts both <Form form={form}> and <Form {...useFormResult()}> spreads.
  return <FormProvider {...(form ?? props)}>{children}</FormProvider>;
}

type FormControlProps = {
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLDivElement>;

function FormControl({ children, className, ...props }: FormControlProps) {
  return (
    <div className={cn("form-control", className)} {...props}>
      {children}
    </div>
  );
}

type FormFieldRenderProps = {
  field: any;
  fieldState: { error?: unknown; invalid?: boolean };
  formState: any;
};

type FormFieldProps = {
  control?: any;
  name: string;
  render?: (props: FormFieldRenderProps) => React.ReactNode;
  children?: React.ReactNode;
} & React.HTMLAttributes<HTMLDivElement>;

function FormField({
  control,
  name,
  render,
  children,
  className,
  ...props
}: FormFieldProps) {
  const ctx = useFormContext<FieldValues>();
  const ctrl = control ?? ctx.control;
  return (
    <Controller
      control={ctrl}
      name={name}
      render={({ field, fieldState, formState }) =>
        render ? render({ field, fieldState, formState }) : (children as any)
      }
    />
  );
}

function FormItem({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("form-item", className)} {...props} />;
}

function FormLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return <Label className={cn("form-label", className)} {...props} />;
}

type FormMessageProps = {
  name?: string;
} & React.HTMLAttributes<HTMLSpanElement>;

function FormMessage({ name, className, ...props }: FormMessageProps) {
  // useFormContext() is null outside a <Form>/<FormProvider>; don't crash.
  const ctx = useFormContext<FieldValues>();
  const fieldState = name && ctx ? ctx.getFieldState(name) : undefined;
  const hasError = !!fieldState?.error;
  return (
    <span
      className={cn("form-message", hasError ? "text-destructive" : "", className)}
      {...props}
    >
      {hasError ? String(fieldState?.error) : null}
    </span>
  );
}

export { Form, FormControl, FormField, FormItem, FormLabel, FormMessage };
