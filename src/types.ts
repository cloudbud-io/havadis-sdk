/**
 * Hand-curated wire types for the /v1 façade, kept 1:1 with the OpenAPI
 * document committed at ./openapi.json (regenerate `generated/` and diff
 * on API upgrades). Response shapes are OPEN on purpose — the server may
 * add fields any day; request shapes list exactly what the API validates.
 */

export type ContentStatus = 'draft' | 'published';

/**
 * The shape a blog was written in when it is not a general post:
 * `use_case` is one product for one industry, from a product-page topic
 * run. Open — new formats may be added.
 */
export type ArticleFormat = 'use_case' | (string & {});

export interface ContentSummary {
  id: string;
  slug: string;
  title: string;
  content_type: string;
  /** The blog's article format; null on every other content. */
  article_format: ArticleFormat | null;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  cover_image_url: string | null;
}

export interface ContentDetail extends ContentSummary {
  summary: string;
  body: string;
  hashtags: string[];
  seo_metadata: {
    meta_title: string;
    meta_description: string;
    keywords: string[];
    slug: string;
  };
  aeo_metadata: {
    featured_snippet_target: string;
    faq_items: { question: string; answer: string }[];
  };
  geo_metadata: {
    citations: { source: string; claim: string }[];
    structured_data: Record<string, unknown>;
  };
}

export interface KeysetPage<T> {
  data: T[];
  has_more: boolean;
  next_cursor: string | null;
  total?: number;
}

export interface Brand {
  id: string;
  name: string;
  website: string;
  industry: string;
  description: string;
  created_at: string;
}

export type JobStatus =
  | 'pending'
  | 'queued'
  | 'running'
  | 'completed'
  | 'completed_with_warnings'
  | 'failed'
  | 'cancelled';

export interface JobPlatform {
  content_type: string;
  status: string;
  content_id: string | null;
  completed_at: string | null;
  failure_reason: string | null;
}

/** Which funnel created a job. Open — new funnels may be added. */
export type JobOrigin =
  | 'manual'
  | 'suggestion'
  | 'search_console'
  | 'bulk_plan'
  | 'ai_visibility'
  | 'meta_ads'
  | 'product_page'
  | (string & {});

/**
 * The origins a create request may state: funnels whose evidence the server
 * does not hold. Every other origin is derived by the server (pass
 * `suggestionId` to get a suggestion's).
 */
export type DeclarableJobOrigin = 'manual' | 'search_console' | 'meta_ads';

export interface Job {
  id: string;
  status: JobStatus | string;
  content_types: string[];
  platforms: JobPlatform[];
  /** Null on jobs created before origins were recorded. */
  origin: JobOrigin | null;
  /** The blog's article format, carried over from its suggestion. */
  article_format: ArticleFormat | null;
  created_at: string;
}

export interface CreateJobParams {
  contentTypes: string[];
  brief: string;
  keywords?: string[];
  language?: string;
  instructions?: string;
  styleUrls?: string[];
  researchUrls?: string[];
  targetPersonaId?: string | null;
  wordCountRange?: string | null;
  aiModelKey?: string | null;
  generateCoverImage?: boolean;
  coverImageReferenceUrl?: string | null;
  coverStyleTemplateKey?: string | null;
  /**
   * Approve a topic suggestion into this job. The server marks it approved
   * and carries over what it promised: its article format (a product-page
   * suggestion is written as a use case), its origin, and the page it was
   * written from as a research source.
   */
  suggestionId?: string | null;
  /** Where the job came from, when the server cannot tell (no suggestion). */
  origin?: DeclarableJobOrigin | null;
  /** Re-run a failed job: links the two attempts and retires the old one. */
  recreatedFromJobId?: string | null;
}

/** What a focused discovery run was pointed at, as its suggestions report it. */
export type TopicFocus =
  | {
      source: 'ai_visibility';
      prompt_id: string;
      /** The question as it read when the run was launched. */
      question: string;
      language: string;
    }
  | {
      source: 'product_page';
      url: string;
      note: string | null;
      /** What the run understood the page to offer; null if it could not tell. */
      product: {
        name: string;
        category: string | null;
        summary: string;
      } | null;
    }
  | {
      source: 'search_console';
      /**
       * The topic from the brand's Search Console coverage list (a product,
       * category or subject from its brand analysis) the run wrote for.
       */
      topic: string;
      language: string;
    };

export interface TopicSuggestion {
  id: string;
  status: 'pending' | 'approved' | 'dismissed';
  title: string;
  short_description: string;
  rationale: string;
  suggested_brief: string;
  suggested_keywords: string[];
  content_type: string;
  language: string;
  /**
   * The industry or audience a product-page suggestion targets, with how
   * well the product fits it (0..1). Null on other suggestions.
   */
  segment: { label: string; fit_score: number } | null;
  /** The format a blog approved from this suggestion is written in. */
  article_format: ArticleFormat | null;
  /** Null for a brand-wide run. */
  focus: TopicFocus | null;
  created_at: string;
}

/** Where a discovery run is. `completed` and `failed` are terminal. */
export type TopicRunStatus =
  | 'pending'
  | 'preparing'
  | 'thinking'
  | 'finalizing'
  | 'completed'
  | 'failed';

export interface TopicRun {
  run_id: string;
  status: TopicRunStatus | (string & {});
  content_type: string;
  /**
   * Why a failed run failed, as a stable code — e.g.
   * `product_page_unreadable` when the product page could not be read.
   * Null otherwise; the raw provider message is never exposed.
   */
  error_code: string | null;
  /**
   * True once the run's charge, or part of it, has been returned: all of it
   * for a failed run, the missing share for a counted run that delivered
   * fewer suggestions than it was asked for.
   */
  credits_refunded: boolean;
  /** The suggestions it produced; read them with `topics.list()`. */
  suggestion_ids: string[];
  created_at: string;
  updated_at: string;
}

/** What to point a discovery run at. Omit for a brand-wide run. */
export type SuggestTopicsFocus =
  | {
      /**
       * One product or service page: it is read, and each suggestion targets
       * one industry segment with a fit score. Blogs approved from them are
       * written as use-case articles. Must be a public http(s) page.
       */
      source: 'product_page';
      url: string;
      /** Optional steer, e.g. "focus on small veterinary clinics". */
      note?: string | null;
    }
  | {
      /** One of the brand's AI-visibility questions. */
      source: 'ai_visibility';
      promptId: string;
    }
  | {
      /**
       * One topic from the brand's Search Console topic coverage (a product,
       * category or subject from its brand analysis, measured against the
       * connected Search Console property). Suggestions answer the real
       * searches behind it. A topic not in the current coverage list is
       * refused with `search_console_topic_not_found`, before any charge.
       */
      source: 'search_console';
      /** 1-120 characters; matched ignoring case and accents. */
      topic: string;
    };

export interface SuggestTopicsParams {
  contentType?: string;
  language?: string;
  targetPersonaId?: string | null;
  generateCoverImage?: boolean;
  coverImageReferenceUrl?: string | null;
  coverStyleTemplateKey?: string | null;
  focus?: SuggestTopicsFocus | null;
  /**
   * Brand-wide runs only: how many suggestions to generate (3-31) instead of
   * the default three, e.g. one per day of a content plan. Charged pro rata
   * per suggestion, and refunded for any the run does not deliver. A focused
   * run decides its own count and refuses this field.
   */
  count?: number;
}

export interface PublishParams {
  title?: string;
  contentHtml?: string;
  coverImageUrl?: string;
}

/** Why Havadis could not refresh your site after a publish. */
export type SiteRefreshFailure =
  | 'wrong_address'
  | 'signature_rejected'
  | 'site_error'
  | 'redirected'
  | 'address_refused'
  | 'unreachable'
  | 'not_sent'
  | (string & {});

export interface PublishResult {
  published: boolean;
  warnings: string[];
  /** Set with `site_refresh_not_triggered`: why the site was not refreshed. */
  site_refresh?: {
    reason: SiteRefreshFailure;
    /** Your site's answer, or null when there was none. */
    http_status: number | null;
  };
}

/** Whether your site put a post live, or holds it (a draft, an approval queue). */
export type SitePublicationStatus = 'published' | 'draft';

/**
 * What your site tells Havadis about a post it received: as the answer to a
 * `content.published` webhook, or later through
 * `contents.reportSitePublication`. Every field is optional in a webhook
 * answer; an answer that says nothing keeps today's behaviour.
 */
export interface SitePublication {
  status: SitePublicationStatus;
  /** The live post's address on your site. Ignored on a draft. */
  url?: string;
  /** Where your site's own editor opens the post (https). */
  editUrl?: string;
}

/** What Havadis recorded, after checking the address is on your site. */
export interface SitePublicationResult {
  status: SitePublicationStatus;
  url: string | null;
  edit_url: string | null;
}

/**
 * Whether the account can produce: `trial` and `active` can; `not_started`
 * and `ended` answer writes with 403 `plan_required`, while reads keep working.
 */
export type AccessState = 'trial' | 'active' | 'ended' | 'not_started';

export interface Me {
  tenant: { id: string; name: string; slug: string; plan: string };
  access: {
    state: AccessState;
    /** ISO-8601. Null when the account is not in its trial. */
    trial_ends_at: string | null;
  };
  api_key: {
    prefix: string;
    label: string;
    scopes: string[];
    /**
     * The brands this key reaches; every other brand answers 404
     * `brand_not_found`. Null on a user-authorized OAuth token, which
     * reaches every brand its user owns.
     */
    brand_ids: string[] | null;
  };
  limits: { rate_limit_per_minute: number; daily_credit_cap: number };
}

export interface Credits {
  balance: number | null;
  is_unlimited: boolean;
  /**
   * The part of `balance` on a deadline: the credits of a running trial, or
   * dated credits an admin granted. Spent first; whatever is left is taken
   * back at `expiring_at`. When `plan` is `none`, the balance is kept but
   * cannot be spent.
   */
  expiring_credits: number;
  /** ISO-8601. Null when nothing is on a deadline. */
  expiring_at: string | null;
  plan: string;
  daily_credit_cap: number;
}

/** What every event about one post names it by. */
interface SiteContentEventBase {
  contentId: string;
  contentType: string;
  /** A blog's article format (`use_case`); null on everything else. */
  articleFormat: ArticleFormat | null;
  /** The path your site serves the post under. */
  slug: string;
}

/** A post went live on the channel your site serves. */
export interface SiteContentPublishedEvent extends SiteContentEventBase {
  event: 'content.published';
  title: string;
}

/** A post was taken off the channel your site serves, or deleted. */
export interface SiteContentUnpublishedEvent extends SiteContentEventBase {
  event: 'content.unpublished';
}

/**
 * A field of a post your site shows, by its public feed name. A field added
 * later arrives as a string you do not know; treat it like any change.
 */
export type SiteContentField =
  | 'title'
  | 'slug'
  | 'summary'
  | 'body'
  | 'metaTitle'
  | 'metaDescription'
  | 'keywords'
  | 'shortAnswer'
  | 'faq'
  | 'cover'
  | 'category'
  | 'author'
  | 'language'
  | 'translations'
  | (string & {});

/**
 * A live post changed. Sent as soon as the change is saved, never for a
 * draft. Read the post again.
 */
export interface SiteContentUpdatedEvent extends SiteContentEventBase {
  event: 'content.updated';
  title: string;
  /**
   * The public feed's `updatedAt` for the post after the change, ISO-8601.
   * An internal-link pass changes the body but leaves it as it was.
   */
  updatedAt: string;
  /** What changed since your site was last told. A hint: read the whole post. */
  changedFields: SiteContentField[];
  /** The slug your site knew, when the change moved the post to a new one. */
  previousSlug?: string;
}

/** An event about one post. */
export type SiteContentEvent =
  | SiteContentPublishedEvent
  | SiteContentUnpublishedEvent
  | SiteContentUpdatedEvent;

/**
 * Sent by the dashboard's "Send test" button. Answer it with a 2xx and
 * ignore it; it only proves the address and the secret work.
 */
export interface SiteWebhookTestEvent {
  event: 'webhook.test';
  /** ISO-8601. */
  sentAt: string;
}

/**
 * The webhook Havadis sends a connected website (see docs/webhooks.md).
 * Read it with `verifyWebhook<SiteRefreshEvent>(...)` and switch on
 * `event`; an event you do not know deserves a 2xx too.
 */
export type SiteRefreshEvent = SiteContentEvent | SiteWebhookTestEvent;
