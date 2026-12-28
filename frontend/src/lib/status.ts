/**
 * Status taxonomy — two vocabularies exist in this project:
 *
 * 1. Service requests (booking form -> /api/requests -> `service_requests`
 *    table / local file store). This is what the admin panel edits today:
 *      pending | in_progress | completed
 *
 * 2. Applications (Supabase `applications` table, see supabase/schema.sql),
 *    the richer customer-account workflow:
 *      new | documents_needed | processing | submitted | completed | cancelled
 *
 * Mapping between them (request status is the coarse view):
 *      pending      <-> new
 *      in_progress  <-> documents_needed / processing / submitted
 *                       (all three are "being worked on" sub-stages)
 *      completed    <-> completed
 *      (none)       <-> cancelled  (requests have no cancelled state yet)
 *
 * Keep both lists in sync with the CHECK constraints in supabase/schema.sql.
 */

export const REQUEST_STATUSES = ["pending", "in_progress", "completed"] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
};

export const REQUEST_STATUS_OPTIONS: { value: RequestStatus; label: string }[] =
  REQUEST_STATUSES.map((value) => ({ value, label: REQUEST_STATUS_LABELS[value] }));

export function isRequestStatus(value: unknown): value is RequestStatus {
  return (
    typeof value === "string" &&
    (REQUEST_STATUSES as readonly string[]).includes(value)
  );
}

export const APPLICATION_STATUSES = [
  "new",
  "documents_needed",
  "processing",
  "submitted",
  "completed",
  "cancelled",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: "New",
  documents_needed: "Documents Needed",
  processing: "Processing",
  submitted: "Submitted",
  completed: "Completed",
  cancelled: "Cancelled",
};

/** Coarse request status -> the application status it corresponds to. */
export const REQUEST_TO_APPLICATION_STATUS: Record<
  RequestStatus,
  ApplicationStatus
> = {
  pending: "new",
  in_progress: "processing",
  completed: "completed",
};

/**
 * Application status -> coarse request status.
 * `cancelled` has no request equivalent, so it maps to null.
 */
export const APPLICATION_TO_REQUEST_STATUS: Record<
  ApplicationStatus,
  RequestStatus | null
> = {
  new: "pending",
  documents_needed: "in_progress",
  processing: "in_progress",
  submitted: "in_progress",
  completed: "completed",
  cancelled: null,
};
