# Current live site vs this repository

Checked 27 December 2026 against https://www.reacting.io. Read this before publishing from this repository.

## Do not publish from this repository yet

The developer took the code from this repository (`1afabc9`) and changed it before publishing. The live homepage file is dated 16 November 2026. Those code changes are not here. Publishing from this repository would undo them and could stop the forms working.

## Confirmed decisions

- Price: £99 per practice per month (confirmed by Ingrid). Replaces £59 everywhere.
- Production email: SendGrid, not Resend. Where `DEVELOPER_HANDOFF.md` describes Resend as the production provider, it is superseded.

## Corrected here to match the live site

- £99 on the pricing card, in the homepage structured data, in `public/llms.txt` and in the design documents.
- WhatsApp number in `.env.production` (it had one digit too many).

## On the live site but still missing here

The developer needs to add the source code for these:

| Area | Live site | This repository |
| --- | --- | --- |
| Hosting | Static files on Azure Storage behind Azure Front Door | Cloudflare/Nitro server build |
| Contact and Book a Demo | Browser posts to `https://octava-website-forms-prod.azurewebsites.net/api/leads` | Server function using Resend (`src/lib/leads/`) |
| Form service | Separate Azure app, source not in this repository | Not present |
| Free Excel templates | Work email requested before download | Direct download, "No sign-up required" |
| Analytics | Microsoft Clarity with consent banner and "Cookie settings" footer link | Not present |
| Privacy and Cookie Policy | Describes SendGrid, Clarity and the template email request | Older text |
| `/features` | Static page that redirects to `/product` | Server 301 redirect |

The privacy and cookie text is deliberately unchanged here, because it must describe the code it is published with. Update it together with the developer's code.

## Verified the same

Apart from the "Cookie settings" footer link, the text of Home, Product, About, Book a Demo, Resources, Terms and the procurement, stock and supplier pages matches. The 40 images and downloads compared are byte-for-byte identical.

## Lovable

The live site does not load anything from Lovable. The build uses the public npm package `@lovable.dev/vite-tanstack-config`, which needs no Lovable account.
