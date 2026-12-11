# Webhooks

Havadis tells your site when a post goes live (`content.published`),
changes while live (`content.updated`) or leaves it (`content.unpublished`),
and signs every delivery with
[Standard Webhooks v1](https://www.standardwebhooks.com) headers:

```
webhook-id:        msg_...
webhook-timestamp: 1756800000
webhook-signature: v1,BASE64HMAC [v1,BASE64HMAC…]
```

The signature is `HMAC-SHA256(key, "<id>.<timestamp>.<raw body>")`, base64
encoded, where `key` is the base64-decoded part of your `whsec_…` secret
after the `whsec_` prefix. `verifyWebhook` does all of this for you.

## The signing secret

Every custom website connection has its own `whsec_…` secret.

- **Shown once.** The dashboard shows it when you connect the site
  (**Settings → Connected accounts → Custom website**). Copy it then into
  your receiver's environment (`HAVADIS_WEBHOOK_SECRET` below). Afterwards
  the connection only shows it masked; the dashboard never shows it again.
- **Lost it, or never copied it?** Press **Rotate** on the connection's
  **Signing secret** row. A connection that has none yet shows
  **Create** instead. The new secret is shown once, the same way.
- **Rotation does not break deliveries.** After a rotation Havadis signs
  every delivery with both the new and the previous secret, until you
  rotate again. Put the new secret on your receiver at your own pace; a
  receiver still holding the previous one keeps passing. The next
  rotation retires the older secret.
- **A GitHub `repository_dispatch` address is not signed.** It carries
  your GitHub token instead, so it has no signing secret. Every post event
  (published, updated, unpublished) arrives as `havadis_publish`, so the
  workflow that rebuilds your site on a publish rebuilds it on an edit too.
  The **Send test** button sends `havadis_test`: list only
  `havadis_publish` in the workflow's `types` so a test does not rebuild
  the site.

## Verifying

```ts
import {
  verifyWebhook,
  WebhookVerificationError,
  type SiteRefreshEvent,
} from '@havadis/sdk';

// The default address: no webhook address to enter on the connection.
app.post('/api/webhooks/havadis', express.raw({ type: '*/*' }), (req, res) => {
  try {
    const event = verifyWebhook<SiteRefreshEvent>(
      req.body,
      req.headers,
      process.env.HAVADIS_WEBHOOK_SECRET!,
    );
    switch (event.event) {
      case 'content.published':
      case 'content.updated':
        refreshPost(event.slug); // read the post again, e.g. contents.get(event.contentId)
        break;
      case 'content.unpublished':
        removePost(event.slug);
        break;
      // webhook.test only proves the address and the secret; an event you
      // do not know gets a 2xx too.
    }
    res.sendStatus(204);
  } catch (err) {
    if (err instanceof WebhookVerificationError) return res.sendStatus(401);
    throw err;
  }
});
```

Rules the verifier enforces for you:

- **Raw bytes.** Verify the exact request body; a re-serialized JSON
  string will not match. (In Express that means `express.raw`, not
  `express.json`, on this route.)
- **5-minute tolerance** on `webhook-timestamp` (configurable) — blocks
  replay of captured deliveries.
- **Multiple signatures accepted.** After a rotation the
  `webhook-signature` header carries one signature per live secret; a
  match with any of them passes, so the secret you hold keeps working.
- **Constant-time comparison.**

## Idempotent handling

When your site cannot take a `content.published`, `content.updated` or
`content.unpublished` for a reason that may pass (no answer within 10
seconds, `408`, `429` or a `5xx`), Havadis sends it again 2, 10 and 60
minutes later, with the `webhook-id` of the first try. A `content.updated`
that a newer change joins in the meantime goes out under a new
`webhook-id`, and its `changedFields` names both changes. A retry that no
longer holds is dropped: the publish of a post unpublished since, or the
unpublish of a post published again. Other failures (`401`, `403`, `404`,
a redirect) are not sent again; the failure shows on the connection row in
the dashboard. The same post can still arrive again as a new event (for
example, published again after an unpublish, or edited twice), with a new
`webhook-id`. Make the handler safe to run twice for the same `contentId`:
refreshing a page again is harmless.

## Payload

| Field | Notes |
| --- | --- |
| `event` | `content.published`, `content.updated`, `content.unpublished` or `webhook.test` |
| `contentId` | Stable id; fetch the content with `contents.get(contentId)` |
| `contentType` | `blog`, `linkedin`, … |
| `articleFormat` | `use_case` for a use-case article (a blog), else `null` |
| `slug` | The path your site serves it under |
| `title` | `content.published` and `content.updated` |
| `updatedAt` | `content.updated` only: the feed's `updatedAt` for the post after the change (an internal-link pass leaves it as it was) |
| `changedFields` | `content.updated` only: what changed, by feed field name (`title`, `slug`, `summary`, `body`, `metaTitle`, `metaDescription`, `keywords`, `shortAnswer`, `faq`, `cover`, `category`, `author`, `language`, `translations`). A hint: read the whole post |
| `previousSlug` | `content.updated` only, when the change moved the post from this slug |

`webhook.test` is sent by the **Send test** button on your site's
connection and carries only `sentAt`. Answer it (and any event you do not
handle) with a 2xx.

## Edits of a live post

When anything your site shows changes on a post that is live on it (the
text, its SEO fields, the FAQ, the cover, how the site files it), Havadis
sends `content.updated` as soon as the change is saved, whatever made it:
the dashboard, the API, MCP, or a rewrite by AI. Changes saved before the
ping goes out travel in it together. A draft, or a post your site holds for
review, gets none. One your site could not take is sent again (see
[Idempotent handling](#idempotent-handling)).

```json
{
  "event": "content.updated",
  "contentId": "64f1c2a9e4b0a1b2c3d4e5f6",
  "contentType": "blog",
  "articleFormat": null,
  "slug": "new-slug",
  "title": "The post's title after the change",
  "updatedAt": "2026-12-03T17:43:31.779Z",
  "changedFields": ["title", "slug", "body"],
  "previousSlug": "old-slug"
}
```

Handle it like `content.published`: read the post again and rebuild its
page. Read it fresh: the public feed lets a copy be cached for 60 seconds,
so skip any cache in front of it. When `previousSlug` is there, the post
moved: rebuild the new path and retire (or redirect) the old one.

Havadis also edits live posts itself: when it links a post to newer posts
on your site (internal links), your site gets `content.updated` with
`changedFields: ["body"]`, and `updatedAt` stays as it was, since the
article itself was not revised.

A receiver that does not know the event answers 2xx and keeps the old page
until the next publish. Answering with `{ status, url }` works as for a
publish (below). Deleting a live post in Havadis sends
`content.unpublished`.

## Where the webhook goes

Havadis sends the webhook to the **webhook address** on your site's
connection. Left empty, that is `https://<your domain>/api/webhooks/havadis`.

Serve your receiver there and leave the address empty: the path then lives
in one place, your code, with nothing on the connection to keep in sync.
Enter an address only when the receiver cannot live there (an API on
another host, such as `https://api.acme.com/api/webhooks/havadis`); otherwise
the default address answers `404` or `405` and your site does not hear
about new posts.

A site that pulls the feed needs no webhook. Failures of the default
address are shown on the connection row only: a publish does not report
them in `site_refresh`.

Havadis calls `https` addresses on public hosts only, never follows a
redirect, and waits at most 10 seconds.

## Telling Havadis where the post went

A site that serves each post under the feed's `slug` needs to do nothing:
Havadis builds the address from your post-URL pattern (the brand's
"Blog yazısı adres kalıbı", e.g. `https://acme.com/blog/{slug}`), or from
the posts of yours Google already shows, and measures the post's
performance from the first day.

If your site gives posts addresses of its own, tell Havadis; what your
site reports always wins over the built address.

**At once:** answer `content.published` (or `content.updated`) with JSON:

```ts
// Published right away:
res.status(200).json({ status: 'published', url: 'https://acme.com/blog/my-post' });

// Kept for review (a draft, an approval queue):
res.status(200).json({ status: 'draft', editUrl: 'https://admin.acme.com/posts/42' });
```

**Later** (your approval queue publishes it hours after the webhook):

```ts
await havadis.brand(brandId).contents.reportSitePublication(contentId, {
  status: 'published',
  url: 'https://acme.com/blog/my-post',
});
```

| Field | Notes |
| --- | --- |
| `status` | `published` when the post is live, `draft` while your site holds it |
| `url` | The live post's address. Must be on your connected site (`www.` is fine); ignored on a draft |
| `editUrl` | Where your own editor opens the post (`https` only) |

A post you report as `draft` shows as waiting in the dashboard; reporting
it `published` later dates it and tells the team. An answer without these
fields changes nothing.

## Troubleshooting

The connection row in the dashboard shows how the last delivery went:

| Reason | What to check |
| --- | --- |
| `wrong_address` (404, 405, 410) | The address answers, but nothing there takes the webhook. Enter your receiver's address on the connection. |
| `signature_rejected` (401, 403) | Your receiver's secret is not this connection's `whsec_…` secret (for a GitHub dispatch: the token was refused). |
| `redirected` | The address redirects. Enter the address it redirects to. |
| `address_refused` | Not `https`, or not a public address. |
| `site_error` | Your receiver answered with another error. |
| `unreachable` | No answer within 10 seconds, or the host could not be reached. |
| `not_sent` | Havadis could not prepare the delivery. Try again in a moment. |

A publish whose webhook failed answers with the same reason in
`site_refresh` (`{ reason, http_status }`), unless it went to the default
address (see [Where the webhook goes](#where-the-webhook-goes)).
