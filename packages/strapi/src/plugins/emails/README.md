## Emails plugin

Global email service for sending depot emails. If enabled, the service is invoked from lifecycle hooks.

For delivery, this plugin uses the official Strapi Email plugin. See the provider configuration here: `https://docs.strapi.io/dev-docs/plugins/email`.

### Build

```bash
pnpm build
```

### Email templates (database-driven)

All email template content is stored in the singleType `plugin::emails.email-template`. For markup and styling [MJML](https://mjml.io/) can be used.

### Provided emails

| Key | Description |
| --- | --- |
| `bookingRequest` | Notify resource owner about a new booking request |
| `bookingConfirmed` | Notify customer after the resource owner confirms a booking |
| `bookingCancelled` | Notify customer and resource owner after either party cancels |
| `resourceAwaitsActivation` | Notify depot administrator about a new resource requiring review/approval |
| `organizationAwaitsActivation` | Template for reviewing a non-profit application. The current service renders it but does not send it. |
| `berlinBooking` | Notify Berlin room provider about a new booking request (and copy to requester) |
| `emailConfirmation` | Registration: confirm email address (sent by users-permissions, see below) |
| `resetPassword` | Forgot password: reset link (sent by users-permissions, see below) |

### Registration and reset password emails (users-permissions)

These two emails are sent by Strapi's core users-permissions plugin, which reads them from its own store (Settings → Users & Permissions plugin → Email templates). To style them like all other emails, maintain them in the email-template singleType instead (`emailConfirmationTitle`/`Body`, `resetPasswordTitle`/`Body`).

The plugin renders title and body into `layout` via MJML and writes the resulting HTML into the users-permissions store:
- on Strapi startup (bootstrap)
- whenever the email-template singleType is saved

If title or body is empty, Strapi's own template is kept. Manual edits in the users-permissions settings are overwritten by the next sync. MJML errors are logged and the current template is kept.

Placeholders are converted to users-permissions syntax (`{{ URL }}` → `<%= URL %>`) and filled by Strapi when sending:

| Email | Body | Title |
| --- | --- | --- |
| `emailConfirmation` | `{{ URL }}`, `{{ CODE }}`, `{{ SERVER_URL }}`, `{{ ADMIN_URL }}`, `{{ USER.username }}`, `{{ USER.email }}` | `{{ USER.username }}`, `{{ USER.email }}` |
| `resetPassword` | `{{ URL }}`, `{{ TOKEN }}`, `{{ SERVER_URL }}`, `{{ ADMIN_URL }}`, `{{ USER.username }}`, `{{ USER.email }}` | `{{ USER.username }}`, `{{ USER.email }}` |

Links must be built like this:

```mjml
<mj-button href="{{ URL }}?confirmation={{ CODE }}">E-Mail bestätigen</mj-button>
<mj-button href="{{ URL }}?code={{ TOKEN }}">Passwort zurücksetzen</mj-button>
```

For reset password, `URL` is the "Reset password page" configured in the users-permissions advanced settings.

Booking status templates use `bookingConfirmedTitle`/`bookingConfirmedBody` and
`bookingCancelledTitle`/`bookingCancelledBody`. Empty fields use German defaults;
the existing `layout` is reused (or a minimal MJML layout when absent).
Placeholders: `customerName`, `resourceOwnerName`, `resourceTitle`, `start`, `ende`,
`bookedUnits`, `bookingUrl`, `priceText`, `actorName`, `actorRole`.
`actorName` and `actorRole` describe who cancelled. Prices come from the saved
booking and are omitted from default content when pricing is disabled.

Status emails run only after a real public-API status change has been persisted.
Each recipient gets one independent send attempt. Failures are logged with
booking ID, mail type and recipient role; the status remains saved. There is no
queue or automatic retry. Admin corrections do not send status emails.

### Mustache-style templating

Templates use a Mustache-like syntax compiled via lodash.template with minimal escaping:
- Interpolation (unescaped): `{{ variable }}`
- Conditionals: `{{ #if condition }}` ... `{{ #elseif other }}` ... `{{ #else }}` ... `{{ /if }}`

### Templates installed by setup

Run `pnpm setup:strapi` from the repository root to fill missing template fields in **Content Manager → Email templates**. Edit them there after installation. The [shipped defaults](templates.json) below use the same field names as the Single Type. The customer-specific raffle fields are left untouched.

#### `layout`

```mjml
<mjml>
  <mj-body background-color="#ebebeb">
    <mj-section background-color="#ffffff" border-radius="8px">
      <mj-column>
        <mj-text font-size="18px" font-weight="bold">{{ headline }}</mj-text>
        {{ content }}
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>
```

#### `bookingRequestTitle`

```text
Neue Buchungsanfrage für {{resourceTitle}}
```

#### `bookingRequestBody`

```mjml
<mj-text>{{ priceText }}</mj-text>
<mj-text>{{ customerName }} möchte {{ bookedUnits }} × {{ resourceTitle }} von {{ start }} bis {{ ende }} ausleihen.</mj-text>
{{ #if commentCustomer }}
<mj-text>Nachricht zur Anfrage: {{ commentCustomer }}</mj-text>
{{ /if }}
<mj-button href="{{ bookingUrl }}">Buchungsanfrage ansehen</mj-button>
```

#### `bookingConfirmedTitle`

```text
Buchung bestätigt
```

#### `bookingConfirmedBody`

```mjml
<mj-text>
  Hallo {{ customerName }},
</mj-text>

<mj-text>
  gute Nachrichten: {{ resourceOwnerName }} hat deine Buchung für
  <strong>{{ resourceTitle }}</strong> bestätigt.
</mj-text>

<mj-text>
  <strong>Deine Buchungsdetails</strong><br />
  Beginn: {{ start }}<br />
  Ende: {{ ende }}<br />
  Anzahl: {{ bookedUnits }}<br />
  Verleiher:in: {{ resourceOwnerName }}
</mj-text>

{{ #if priceText }}
<mj-text>
  {{ priceText }}
</mj-text>
{{ /if }}

<mj-text>
  Alle Details findest du in deiner Buchungsübersicht.
  Wenn du Änderungen benötigst, storniere bitte die bestehende
  Buchung und sende eine neue Anfrage.
</mj-text>

<mj-button href="{{ bookingUrl }}">
  Buchung ansehen
</mj-button>
```

#### `bookingCancelledTitle`

```text
Buchung storniert
```

#### `bookingCancelledBody`

```mjml
<mj-text>
  Hallo,
</mj-text>

<mj-text>
  die Buchung für <strong>{{ resourceTitle }}</strong> wurde von
  {{ actorName }} ({{ actorRole }}) storniert.
</mj-text>

<mj-text>
  <strong>Details der stornierten Buchung</strong><br />
  Ausleiher:in: {{ customerName }}<br />
  Verleiher:in: {{ resourceOwnerName }}<br />
  Beginn: {{ start }}<br />
  Ende: {{ ende }}<br />
  Anzahl: {{ bookedUnits }}
</mj-text>

<mj-text>
  Diese Nachricht geht an beide Beteiligten.
  Die stornierte Buchung kann nicht wieder aktiviert werden.
  Falls ihr eine neue Buchung vereinbaren möchtet, ist eine
  neue Buchungsanfrage erforderlich.
</mj-text>

<mj-button href="{{ bookingUrl }}">
  Stornierte Buchung ansehen
</mj-button>
```

#### `resourceAwaitsActivationTitle`

```text
Neue Ressource freischalten: {{resourceTitle}}
```

#### `resourceAwaitsActivationBody`

```mjml
<mj-text>{{ username }} hat „{{ resourceTitle }}“ eingestellt. Bitte prüfe die Ressource vor der Veröffentlichung in der Verwaltung.</mj-text>
```

#### `organizationAwaitsActivationTitle`

```text
Antrag auf Anerkennung der Gemeinnützigkeit
```

#### `organizationAwaitsActivationBody`

```mjml
<mj-text>Ein Antrag auf Anerkennung der Gemeinnützigkeit liegt vor. Bitte prüfe die Angaben zur Organisation in der Verwaltung.</mj-text>
```

#### `berlinBookingTitle`

```text
Raumanfrage für {{ resourceTitle }}
```

#### `berlinBookingTitleCopy`

```text
Deine Raumanfrage für {{ resourceTitle }}
```

#### `berlinBookingBody`

```mjml
<mj-text>{{ contactName }} fragt den Raum „{{ resourceTitle }}“ für den Zeitraum vom {{ startDate }} bis {{ endDate }} an.</mj-text>
<mj-text>Vorhaben: {{ projectTitle }}<br />{{ projectDescription }}<br />Anzahl der Personen: {{ personCount }}</mj-text>
<mj-text>Kontakt: {{ contactEmail }}</mj-text>
```

#### `emailConfirmationTitle`

```text
E-Mail-Adresse bestätigen
```

#### `emailConfirmationBody`

```mjml
<mj-text>Bitte bestätige deine E-Mail-Adresse, um die Registrierung abzuschließen.</mj-text>
<mj-button href="{{ URL }}?confirmation={{ CODE }}">E-Mail-Adresse bestätigen</mj-button>
```

#### `resetPasswordTitle`

```text
Passwort zurücksetzen
```

#### `resetPasswordBody`

```mjml
<mj-text>Über diesen Link kannst du ein neues Passwort festlegen. Wenn du das Zurücksetzen nicht angefordert hast, kannst du diese Nachricht ignorieren.</mj-text>
<mj-button href="{{ URL }}?code={{ TOKEN }}">Neues Passwort festlegen</mj-button>
```
