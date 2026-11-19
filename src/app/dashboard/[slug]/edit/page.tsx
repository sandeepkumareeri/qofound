"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Plus, ArrowRight } from "lucide-react";
import {
  companyFormSchema,
  type CompanyFormValues,
  milestoneFormSchema,
  type MilestoneFormValues,
  evidenceFormSchema,
  type EvidenceFormValues,
  EVIDENCE_LABELS,
} from "@/lib/validations";
import {
  updateCompany as updateCompanyAction,
  type CompanyRow,
} from "@/lib/actions/companies";
import { addMilestone, deleteMilestone, updateMilestone, listMilestones } from "@/lib/actions/milestones";
import { addEvidence, updateEvidenceLabel, listEvidence } from "@/lib/actions/evidence";
import { addCompanyUpdate, listUpdates } from "@/lib/actions/updates";
import {
  addCompanyMember,
  findProfileByEmail,
  listCompanyMembers,
  removeCompanyMember,
  updateCompanyMemberRole,
} from "@/lib/actions/members";

function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ");
}

export default function EditCompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [company, setCompany] = useState<CompanyRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/company/me/${(await params).slug}`);
      if (!res.ok) {
        setLoading(false);
        return;
      }
      const json = await res.json();
      if (!cancelled) {
        setCompany(json.company ?? null);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <div className="py-10 px-6">Loading…</div>;
  if (!company) return <div className="py-10 px-6">Company not found.</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 px-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-dark-text">{company.name}</h1>
          <p className="text-brand-muted-text text-sm">
            Edit your Company Passport. Changes are saved per section.
          </p>
        </div>
        <Link
          href={`/companies/${company.slug}`}
          className="flex items-center gap-2 text-sm font-medium text-brand-dark-text hover:text-brand-forest"
        >
          <ArrowRight className="h-4 w-4" /> View public passport
        </Link>
      </div>

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="details">Company details</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="evidence">Evidence</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="updates">Company updates</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="w-full">
          <DetailsForm company={company} />
        </TabsContent>
        <TabsContent value="milestones" className="w-full">
          <MilestonesSection companyId={company.id} />
        </TabsContent>
        <TabsContent value="evidence" className="w-full">
          <EvidenceSection companyId={company.id} />
        </TabsContent>
        <TabsContent value="updates" className="w-full">
          <UpdatesSection companyId={company.id} />
        </TabsContent>
        <TabsContent value="team" className="w-full">
          <TeamSection companyId={company.id} company={company} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DetailsForm({ company }: { company: CompanyRow }) {
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema) as any,
    defaultValues: {
      name: company.name,
      slug: company.slug,
      one_line: company.one_line ?? "",
      description: company.description ?? "",
      industry: company.industry ?? "",
      country: company.country ?? "",
      city: company.city ?? "",
      stage: company.stage as any,
      product_status: company.product_status as any,
      website: company.website ?? "",
      founded_year: company.founded_year ?? "",
      problem: company.problem ?? "",
      solution: company.solution ?? "",
      product: company.product ?? "",
      market: company.market ?? "",
      business_model: company.business_model ?? "",
      funding_history_declaration: company.funding_history_declaration ?? "",
      first_believer_round: !!company.first_believer_round,
      first_believer_round_details: company.first_believer_round_details ?? "",
    },
  });

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = async (values: any) => {
    setError(null);
    startTransition(async () => {
      const result = await updateCompanyAction(
        company.slug,
        company.founder_id!,
        values
      );
      if (result.error) {
        setError(result.error instanceof Error ? result.error.message : "Failed to save");
        toast.error("Failed to save");
        return;
      }
      toast.success("Saved");
    });
  };

  return (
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
                      <Input {...field} />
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
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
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
                    <Textarea {...field} rows={3} />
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
              <CardTitle>Problem, solution, product</CardTitle>
              <CardDescription>Describe what you are building.</CardDescription>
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
                        <Textarea {...field} rows={4} />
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
                        <Textarea {...field} rows={4} />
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
                        <Textarea {...field} rows={4} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive text-sm">
            {error}
          </div>
        )}

        <CardFooter className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving…" : "Save changes"}
          </Button>
        </CardFooter>
        </form>
      </Form>
  );
}

function MilestonesSection({ companyId }: { companyId: string }) {
  const [milestones, setMilestones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const result = await listMilestones(companyId);
      if (!result.error) setMilestones(result.milestones);
      setLoading(false);
    })();
  }, [companyId]);

  const form = useForm<MilestoneFormValues>({
    resolver: zodResolver(milestoneFormSchema) as any,
    defaultValues: { title: "", description: "", date: "", status: "planned" },
  });

  const onAdd = async (values: MilestoneFormValues) => {
    const result = await addMilestone(companyId, values);
    if (result.error) {
      toast.error("Failed to add milestone");
      return;
    }
    setMilestones((prev) => [...prev, result.milestone as any]);
    (form as any).reset();
  };

  const onDelete = async (id: string) => {
    const result = await deleteMilestone(id, companyId);
    if (result.error) {
      toast.error("Failed to delete milestone");
      return;
    }
    setMilestones((prev) => prev.filter((m) => m.id !== id));
  };

  const onToggle = async (m: any) => {
    await updateMilestone(
      m.id,
      companyId,
      { status: m.status === "achieved" ? "planned" : "achieved" }
    );
    setMilestones((prev) =>
      prev.map((x) =>
        x.id === m.id ? { ...x, status: x.status === "achieved" ? "planned" : "achieved" } : x
      )
    );
    toast.success("Milestone updated");
  };

  if (loading) return <div className="h-32 flex items-center justify-center">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <h2 className="text-xl font-bold text-brand-dark-text">Milestones</h2>
        <form
          onSubmit={form.handleSubmit(onAdd)}
          className="flex gap-2 w-full md:w-auto"
        >
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="p-0">
                <FormControl>
                  <Input {...field} placeholder="New milestone…" />
                </FormControl>
              </FormItem>
            )}
          />
          <Button type="submit" className="px-4">
            <Plus className="h-4 w-4" />
          </Button>
        </form>
      </div>

      <div className="space-y-3">
        {milestones.length === 0 && (
          <p className="text-brand-muted-text text-sm">No milestones yet.</p>
        )}
        {milestones.map((m) => (
          <Card key={m.id} className="border-border p-4">
            <CardHeader className="flex flex-row items-center justify-between py-2">
              <div>
                <CardTitle className="text-brand-dark-text text-sm">{m.title}</CardTitle>
                {m.description && (
                  <CardDescription className="text-brand-muted-text text-xs">{m.description}</CardDescription>
                )}
              </div>
              <Badge variant={m.status === "achieved" ? "default" : "secondary"}>
                {m.status}
              </Badge>
            </CardHeader>
            <CardFooter className="flex items-center gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => onToggle(m)}>
                {m.status === "achieved" ? "Mark planned" : "Mark achieved"}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete(m.id)} className="text-destructive">
                Delete
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

function EvidenceSection({ companyId }: { companyId: string }) {
  const [evidence, setEvidence] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const result = await listEvidence(companyId);
      if (!result.error) setEvidence(result.evidence);
      setLoading(false);
    })();
  }, [companyId]);

  const form = useForm<EvidenceFormValues>({
    resolver: zodResolver(evidenceFormSchema),
    defaultValues: { title: "", description: "", label: "founder_submitted" },
  });

  const onAdd = async (values: EvidenceFormValues, e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const file = formData.get("file") as File | null;

    const result = await addEvidence(companyId, values, file ?? undefined);
    if (result.error) {
      toast.error("Failed to upload evidence");
      return;
    }
    setEvidence((prev) => [...prev, result.evidence as any]);
    (form as any).reset();
    (e.currentTarget as HTMLFormElement).reset();
  };

  const onLabelChange = async (e: any, label: any) => {
    const result = await updateEvidenceLabel(e.id, companyId, label, null);
    if (result.error) {
      toast.error("Failed to update label");
      return;
    }
    toast.success("Label updated");
    setEvidence((prev) => prev.map((x) => (x.id === e.id ? { ...x, label } : x)));
  };

  if (loading) return <div className="h-32 flex items-center justify-center">Loading…</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-brand-dark-text">Evidence &amp; supporting documents</h2>
      <p className="text-brand-muted-text text-sm">
        Upload documents that back up your claims. Labels: founder submitted ·
        reviewed · independently verified. Qofound never auto-verifies uploads.
      </p>

      <form
        onSubmit={(e) => onAdd(form.getValues(), e)}
        className="grid sm:grid-cols-2 gap-4"
      >
        <div className="flex flex-col gap-2">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Pitch deck" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          </div>
          <div className="flex flex-col gap-2">
            <FormField
              control={form.control}
              name="label"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Evidence label</FormLabel>
                  <FormControl>
                    <Select {...field} onValueChange={field.onValueChange as any}>
                      <SelectValue placeholder="Label" />
                      <SelectContent>
                        {EVIDENCE_LABELS.map((l) => (
                          <SelectItem key={l.value} value={l.value}>
                            {l.label}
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
            </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={2} placeholder="What does this document show?" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <label className="text-sm font-medium text-brand-dark-text">File</label>
            <input
              type="file"
              name="file"
              className="block w-full text-sm text-brand-muted-text file:mr-4 file:py-2 file:rounded-md file:border-0 file:text-brand-forest file:font-semibold"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit">Upload evidence</Button>
          </div>
        </form>

        <div className="space-y-3">
          {evidence.length === 0 && (
            <p className="text-brand-muted-text text-sm">No evidence yet.</p>
          )}
          {evidence.map((e) => (
            <Card key={e.id} className="border-border p-4">
              <CardHeader className="flex flex-row items-center justify-between py-2">
                <div className="flex flex-col gap-1">
                  <CardTitle className="text-brand-dark-text text-sm">{e.title}</CardTitle>
                  {e.description && (
                    <CardDescription className="text-[11px] text-brand-muted-text">{e.description}</CardDescription>
                  )}
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {e.label}
                </Badge>
              </CardHeader>
              <CardFooter className="flex items-center gap-2 pt-2">
                {e.file_url ? (
                  <a href={e.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-forest underline">
                    View document
                  </a>
                ) : (
                  <span className="text-xs text-brand-muted-text">No file</span>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(ev) => {
                    ev.preventDefault();
                    const label = window.prompt(
                      "Label (founder_submitted / reviewed / independently_verified)",
                      e.label
                    );
                    if (label) onLabelChange(ev, label);
                  }}
                >
                  Change label
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
  );
}

function UpdatesSection({ companyId }: { companyId: string }) {
  const [updates, setUpdates] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const result = await listUpdates(companyId);
      if (!result.error) setUpdates(result.updates);
    })();
  }, [companyId]);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-brand-dark-text">Company updates</h2>
      <p className="text-brand-muted-text text-sm">
        Publish updates so followers can track progress.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          void addCompanyUpdate(companyId, {
            title: data.get("title") as string,
            body: data.get("body") as string,
            publish: data.get("publish") === "on",
          }).then((r) => {
            if (r.error) {
              toast.error("Failed to publish update");
              return;
            }
            toast.success("Update published");
            setUpdates([...updates, r.update as any]);
            (e.target as HTMLFormElement).reset();
          });
        }}
        className="space-y-4"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-dark-text">Title</label>
            <input
              name="title"
              className="border border-input bg-background rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-forest"
              defaultValue=""
            />
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <label className="text-sm font-medium text-brand-dark-text">Body</label>
            <textarea
              name="body"
              rows={3}
              className="border border-input bg-background rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-forest"
              defaultValue=""
            />
          </div>
          <div className="flex items-center gap-2">
            <input name="publish" type="checkbox" className="h-4 w-4 shrink-0" defaultChecked />
            <label className="text-sm text-brand-dark-text">Publish now (otherwise draft)</label>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit">Add update</Button>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        {updates.length === 0 && (
          <p className="text-brand-muted-text text-sm">No updates yet.</p>
        )}
        {updates.map((u) => (
          <Card key={u.id} className="border-border p-4">
            <CardHeader className="py-2">
              <CardTitle className="text-brand-dark-text text-sm">{u.title}</CardTitle>
              <CardDescription className="text-[11px] text-brand-muted-text">
                {u.published_at ? new Date(u.published_at).toLocaleDateString() : "Draft"}
              </CardDescription>
            </CardHeader>
            <CardContent className="pb-2">
              <p className="text-brand-muted-text text-sm leading-relaxed">{u.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function TeamSection({
  companyId,
  company,
}: {
  companyId: string;
  company: any;
}) {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingEmail, setAddingEmail] = useState("");
  const [addingRole, setAddingRole] = useState("member");
  const [addPending, setAddPending] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const result = await listCompanyMembers(companyId);
      if (!result.error) setMembers(result.members);
      setLoading(false);
    })();
  }, [companyId]);

  const onAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setAddPending(true);

    const profileResult = await findProfileByEmail(addingEmail);
    if (profileResult.error || !profileResult.profile) {
      setAddError("No account found with that email address.");
      setAddPending(false);
      return;
    }

    const profile = profileResult.profile;
    const alreadyMember = members.some((m) => m.profile?.id === profile.id);
    if (alreadyMember) {
      setAddError("This person is already a team member.");
      setAddPending(false);
      return;
    }

    const result = await addCompanyMember(companyId, {
      profile_id: profile.id,
      role: addingRole,
    });
    setAddPending(false);
    if (result.error) {
      setAddError(result.error instanceof Error ? result.error.message : "Failed to add member");
      return;
    }
    setMembers((prev) => [...prev, result.member as any]);
    setAddingEmail("");
    setAddingRole("member");
  };

  const onRemove = async (memberId: string) => {
    const result = await removeCompanyMember(companyId, memberId);
    if (result.error) {
      toast.error("Failed to remove member");
      return;
    }
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    toast.success("Member removed");
  };

  const onRoleChange = async (member: any, role: string) => {
    const result = await updateCompanyMemberRole(companyId, member.id, role);
    if (result.error) {
      toast.error("Failed to update role");
      return;
    }
    setMembers((prev) =>
      prev.map((m) => (m.id === member.id ? { ...m, role } : m))
    );
    toast.success("Role updated");
  };

  if (loading) return <div className="h-32 flex items-center justify-center">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <h2 className="text-xl font-bold text-brand-dark-text">Team</h2>
        <p className="text-brand-muted-text text-sm">
          Add people who help build this company. They&rsquo;ll appear on the
          public passport.
        </p>
      </div>

      <form onSubmit={onAdd} className="space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-dark-text">Email</label>
            <input
              name="email"
              value={addingEmail}
              onChange={(e) => setAddingEmail(e.target.value)}
              placeholder=" teammate@example.com"
              className="border border-input bg-background rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-forest"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-dark-text">Role</label>
            <select
              value={addingRole}
              onChange={(e) => setAddingRole(e.target.value)}
              className="border border-input bg-background rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-forest"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={addPending}>
              {addPending ? "Adding…" : "Add member"}
            </Button>
          </div>
        </div>
        {addError && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive text-sm">
            {addError}
          </div>
        )}
      </form>

      <div className="space-y-3">
        {members.length === 0 && (
          <p className="text-brand-muted-text text-sm">
            No team members yet. Add your first teammate above.
          </p>
        )}
        {members.map((m) => (
          <Card key={m.id} className="border-border p-4">
            <CardHeader className="flex flex-row items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8 border border-background">
                  <AvatarFallback>{(m.profile?.full_name ?? m.profile?.email ?? "?")[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-brand-dark-text text-sm">
                    {m.profile?.full_name ?? m.profile?.email ?? "Unknown"}
                  </CardTitle>
                  <CardDescription className="text-[11px] text-brand-muted-text">
                    {m.profile?.email ?? ""}
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={m.role}
                  onChange={(e) => onRoleChange(m, e.target.value)}
                  className="border border-input bg-background rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-brand-forest"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(m.id)}
                  className="text-destructive"
                  disabled={m.profile?.id === company.founder_id}
                >
                  Remove
                </Button>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
