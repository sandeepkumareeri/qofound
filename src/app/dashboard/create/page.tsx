"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import { redirect } from "next/navigation";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { createCompany } from "@/lib/actions/companies";
import {
  companyFormSchema,
  type CompanyFormValues,
  STAGES,
  PRODUCT_STATUSES,
  INDUSTRIES,
  COUNTRIES,
} from "@/lib/validations";
import { cn } from "@/lib/utils";

export default function CreateCompanyPage() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema) as any,
    defaultValues: {
      name: "",
      slug: "",
      one_line: "",
      description: "",
      industry: "",
      country: "",
      city: "",
      stage: undefined,
      product_status: undefined,
      website: "",
      founded_year: "",
      problem: "",
      solution: "",
      product: "",
      market: "",
      business_model: "",
      funding_history_declaration:
        "No external equity investment has been received.",
      first_believer_round: false,
      first_believer_round_details: "",
    },
  });

  const onSubmit = async (values: CompanyFormValues) => {
    setError(null);
    startTransition(async () => {
      const result = await createCompany(values);
      if (result.error) {
        setError(
          result.error instanceof Error
            ? result.error.message
            : "Failed to create company"
        );
        toast.error("Failed to create Company Passport");
        return;
      }
      if (result.company) {
        toast.success("Company Passport created");
        redirect(`/dashboard/${(result.company as any).slug}/edit`);
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="pb-4">
        <p className="eyebrow text-brand-secondary">Cohort 01 · New passport</p>
        <h1 className="display mt-3 text-5xl text-ink">Create your Company Passport.</h1>
        <p className="mt-3 text-ink-soft">
          Start with the basics — you can add milestones and evidence next. It stays private until
          you publish.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Company identity</CardTitle>
              <CardDescription>
                Public identity shown on your Company Passport and discovery page.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. TeacherDox" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Slug (URL)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. teacherdox" />
                      </FormControl>
                      <FormMessage />
                      <p className="text-xs text-brand-muted-text">
                        Lowercase, numbers and hyphens only.
                      </p>
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="one_line"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>One-line description</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Reads the classroom board and writes the teaching diary, on WhatsApp." />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="industry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Industry</FormLabel>
                      <FormControl>
                        <Select {...field} onValueChange={field.onValueChange}>
                          <SelectValue placeholder="Select" />
                          <SelectContent>
                            {INDUSTRIES.map((i) => (
                              <SelectItem key={i} value={i}>
                                {i}
                              </SelectItem>
                            ))}
                          </SelectContent>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <FormControl>
                        <Select {...field} onValueChange={field.onValueChange}>
                          <SelectValue placeholder="Select" />
                          <SelectContent>
                            {COUNTRIES.map((c) => (
                              <SelectItem key={c} value={c}>
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. Kochi" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Separator />

          <Card>
            <CardHeader>
              <CardTitle>Problem, solution, product</CardTitle>
              <CardDescription>
                Describe what you are building. AI can help structure this later.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="problem"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Problem</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="solution"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Solution</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="product"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Separator />

          <Card>
            <CardHeader>
              <CardTitle>Market &amp; business model</CardTitle>
              <CardDescription>
                Who you serve and how you intend to sustain the company.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="market"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Market</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="business_model"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business model</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="stage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company stage</FormLabel>
                      <FormControl>
                        <Select {...field} onValueChange={field.onValueChange}>
                          <SelectValue placeholder="Select" />
                          <SelectContent>
                            {STAGES.map((s) => (
                              <SelectItem key={s.value} value={s.value}>
                                {s.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="product_status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product status</FormLabel>
                      <FormControl>
                        <Select {...field} onValueChange={field.onValueChange}>
                          <SelectValue placeholder="Select" />
                          <SelectContent>
                            {PRODUCT_STATUSES.map((p) => (
                              <SelectItem key={p.value} value={p.value}>
                                {p.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="founded_year"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Founded year</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="https://" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Separator />

          <Card>
            <CardHeader>
              <CardTitle>Funding declaration</CardTitle>
              <CardDescription>
                Declare your external equity investment history transparently.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="funding_history_declaration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Funding history declaration</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={3} />
                    </FormControl>
                    <FormMessage />
                    <p className="text-xs text-brand-muted-text">
                      State whether you have received external equity investment.
                      Qofound does not issue shares or collect investment money.
                    </p>
                  </FormItem>
                )}
              />
              <FormItem>
                <FormControl>
                  <Checkbox
                    checked={form.watch("first_believer_round") === true}
                    onCheckedChange={(value) => form.setValue("first_believer_round", value)}
                  />
                </FormControl>
                <label className="text-sm text-brand-dark-text leading-none">
                  I intend to make up to 10% of equity available to First
                  Believers (non-binding, founder-defined terms, subject to
                  applicable law)
                </label>
              </FormItem>
              <FormField
                control={form.control}
                name="first_believer_round_details"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Believer Round details</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={3} placeholder="Terms, process, timeline…" />
                    </FormControl>
                    <FormMessage />
                    <p className="text-xs text-brand-muted-text">
                      Non-binding intention only. No equity is reserved or
                      promised by the software.
                    </p>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive text-sm">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" disabled={isPending}>
              Discard
            </Button>
            <Button type="submit" disabled={isPending} className="px-8">
              {isPending ? "Creating…" : "Create Company Passport"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
