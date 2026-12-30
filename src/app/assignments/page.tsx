import { AssignmentsOverview } from "@/components/assignments/assignments-overview";

type AssignmentFilter = "all" | "pending" | "submitted" | "overdue" | "graded";

const validFilters = new Set<AssignmentFilter>([
  "all",
  "pending",
  "submitted",
  "overdue",
  "graded",
]);

export default async function AssignmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const initialStatus =
    status && validFilters.has(status as AssignmentFilter)
      ? (status as AssignmentFilter)
      : "all";

  return <AssignmentsOverview initialStatus={initialStatus} />;
}
