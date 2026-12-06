export type UserRole = 'ADMIN' | 'STAFF' | 'CLIENT';

export type BookingStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'DISCUSSION'
  | 'QUOTATION_SENT'
  | 'CONFIRMED'
  | 'EVENT_COMPLETED'
  | 'DELIVERY_IN_PROGRESS'
  | 'DELIVERY_COMPLETED'
  | 'CANCELLED';

export const BOOKING_STATUSES: BookingStatus[] = [
  'NEW',
  'CONTACTED',
  'DISCUSSION',
  'QUOTATION_SENT',
  'CONFIRMED',
  'EVENT_COMPLETED',
  'DELIVERY_IN_PROGRESS',
  'DELIVERY_COMPLETED',
  'CANCELLED',
];

export type AlbumCategory =
  | 'Engagement'
  | 'Mehndi'
  | 'Haldi'
  | 'Wedding'
  | 'Reception'
  | 'Pre-Wedding'
  | 'Custom';

export interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  account_status: 'ACTIVE' | 'DISABLED' | 'DELETION_REQUESTED';
  invited_at: string | null;
  last_login_at: string | null;
  created_at: string;
}

export interface ClientRow {
  id: string;
  user_id: string | null;
  full_name: string;
  partner_name: string | null;
  email: string;
  phone: string | null;
  city: string | null;
  notes: string | null;
  access_enabled: boolean;
  invited_at: string | null;
  created_at: string;
}

export interface BookingRow {
  id: string;
  client_id: string | null;
  client_name: string;
  phone: string;
  email: string;
  event_type: string;
  event_date: string;
  event_time: string | null;
  venue: string | null;
  location: string;
  package_details: string | null;
  booking_notes: string | null;
  internal_notes: string | null;
  offline_payment_notes: string | null;
  status: BookingStatus;
  delivery_status: 'PENDING' | 'CURATING' | 'IN_PROGRESS' | 'READY' | 'DELIVERED';
  archived_at: string | null;
  created_at: string;
}

export interface ProjectRow {
  id: string;
  booking_id: string | null;
  client_id: string | null;
  title: string;
  slug: string | null;
  event_type: string;
  event_date: string | null;
  location: string | null;
  description: string | null;
  cover_path: string | null;
  status: 'PLANNING' | 'SHOOT_COMPLETED' | 'EDITING' | 'GALLERY_LIVE' | 'ARCHIVED';
  public_story_slug: string | null;
  public_story_title: string | null;
  public_story_subtitle: string | null;
  public_story_intro: string | null;
  public_story_closing_note: string | null;
  public_story_published: boolean;
  public_story_published_at: string | null;
  created_at: string;
}

export interface AlbumRow {
  id: string;
  project_id: string;
  title: string;
  category: AlbumCategory;
  description: string | null;
  cover_path: string | null;
  sort_order: number;
  is_published: boolean;
  expires_at: string | null;
  passcode_hash: string | null;
  passcode_hint: string | null;
  allow_individual_download: boolean;
  allow_album_download: boolean;
  allow_original_download: boolean;
  allow_favourites: boolean;
  delivery_status: 'CURATING' | 'IN_REVIEW' | 'READY' | 'DELIVERED';
  created_at: string;
  projects?: { title: string; client_id: string | null; event_date: string | null } | null;
}

export interface MediaAssetRow {
  id: string;
  album_id: string;
  project_id: string;
  media_type: 'PHOTO' | 'VIDEO';
  title: string | null;
  caption: string | null;
  preview_path: string;
  original_path: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  sort_order: number;
  is_favourite: boolean;
  allow_download: boolean;
  created_at: string;
}

export interface DownloadLogRow {
  id: string;
  client_id: string | null;
  user_id: string | null;
  media_id: string | null;
  album_id: string | null;
  download_type: 'PREVIEW' | 'ORIGINAL' | 'ALBUM_BUNDLE';
  downloaded_at: string;
  metadata: Record<string, unknown>;
}

export interface PrivacyRequestRow {
  id: string;
  reference_number: string;
  user_id: string | null;
  client_id: string | null;
  requester_name: string;
  requester_email: string;
  requester_phone: string | null;
  request_type: 'ACCESS' | 'CORRECTION' | 'ERASURE' | 'CONSENT_WITHDRAWAL' | 'NOMINATION';
  details: string;
  status:
    | 'SUBMITTED'
    | 'IDENTITY_VERIFICATION'
    | 'IN_REVIEW'
    | 'ADDITIONAL_INFO_REQUIRED'
    | 'COMPLETED'
    | 'REJECTED_RETENTION_REQUIRED';
  identity_verified: boolean;
  assigned_to: string | null;
  internal_notes: string | null;
  resolution_reason: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface GrievanceRow {
  id: string;
  reference_number: string;
  user_id: string | null;
  complainant_name: string;
  complainant_email: string;
  complainant_phone: string | null;
  subject: string;
  description: string;
  related_reference: string | null;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED';
  assigned_to: string | null;
  resolution_notes: string | null;
  resolved_at: string | null;
  created_at: string;
}

export interface PrivacyIncidentRow {
  id: string;
  incident_code: string;
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'SUSPECTED' | 'CONTAINED' | 'UNDER_REVIEW' | 'RESOLVED';
  discovered_at: string;
  summary: string;
  affected_user_count: number;
  affected_user_notes: string | null;
  checklist_json: Array<{ step: string; done: boolean }>;
  actions_taken: string | null;
  dpbi_notification_decision: string;
  created_at: string;
}

export interface PublicationPermissionRow {
  id: string;
  project_id: string | null;
  album_id: string | null;
  media_id: string | null;
  client_id: string;
  private_gallery_delivery: boolean;
  website_publication: boolean;
  instagram_social: boolean;
  promotional_use: boolean;
  testimonial_use: boolean;
  identifiable_guests_present: boolean;
  minor_or_guardian_consent_confirmed: boolean;
  guardian_notes: string | null;
  minors_present: boolean;
  consent_method: 'SIGNED_FORM' | 'EMAIL' | 'WHATSAPP' | 'WRITTEN_MESSAGE' | 'OFFLINE_RECORD';
  consent_confirmed_at: string | null;
  permission_notes: string | null;
  policy_version: string;
  updated_at: string;
}

export interface ActivityLogRow {
  id: string;
  actor_user_id: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string;
  created_at: string;
}
