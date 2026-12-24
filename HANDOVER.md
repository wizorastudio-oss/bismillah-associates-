# Bismillah Associates demo

Run `npm run dev` for local editing. For a release preview, run `npm run build` followed by `npm start`. Stop the local preview before rebuilding in the same folder.

## Source and content

[Content inventory](./content-inventory.json) is a snapshot of the original demo. [Property data](./data/properties.json) remains the seed for the public site and demo admin. The original 12 titles also appear on the [source homepage](https://bismillah-associates.wizora.studio/). Seven records are for sale and five for rent. Nine are marked available and three sold out. The site calculates counts from the current browser inventory. No rental period is inferred.

[Agency settings](./lib/agency-config.ts) retain the supplied contact destinations, logo, office address and coordinates. [Editorial content](./data/editorial.json) retains the four team profiles and three guide summaries. The summaries expand in place. The site uses local Manrope and Cormorant Garamond files with their licences in `public/fonts`.

The heart on each listing saves its ID locally. The header heart opens a side-by-side comparison, with an option to prepare one WhatsApp message containing links to all saved listings. Visitors must review and send it in WhatsApp.

## The Karachi Collection

[Reusable design prompt](./BISMILLAH-DESIGN-PROMPT.md) includes the references, visual direction, user flows and acceptance checks. [Image prompts](./hero-prompt.md) describe the architectural illustrations and the Karachi skyline.

- Choose Guided search to build a three-step brief using available listings only. The main search and catalogue also include sold-out records unless status is filtered. The homepage collection shows available records. Its Commercial view includes offices and shops.
- Use More filters to pick an amenity. Save a search after applying a filter or sort. The saved items reopen in the current view. Copy link shares filters or a property address. Local preview links only work on the preview computer. Links should use the approved production domain after deployment.
- Open the header heart to compare saved properties and write individual notes. Clear a note before removing a property to erase it. Otherwise the note reappears when the listing is saved again. Searches, notes, favourites and demo edits are stored in the browser profile. Anyone using that profile can see them. The WhatsApp draft and property printout exclude notes.
- Available listings include a viewing request with Karachi date and optional time. The agency must confirm the requested time. No appointment, lead or message is created automatically. Use Print sheet for the branded A4 page or save it to PDF through the browser. On sold-out records the alternative enquiry replaces the viewing request.
- Open a portrait to see the original demo bio. The agency receives consultant-specific enquiries at the shared number. The customer chooses whether to send.

## Before public launch

- Confirm each price, availability, description, location, exact pin and rental term. Check the directions pin against the office entrance.
- The original portraits and property photography come from Unsplash. The site labels these as samples. Obtain confirmed staff portraits, consent and matching site photos. In particular, the Tariq Road and Saddar shop covers show residential spaces, the Scheme 33 gallery shows landscapes, and the DHA Phase 6 and Malir Cantt galleries show differing house exteriors. Local WebP copies retain the source photo IDs. The courtyard, villa, waterfront and city drawing are editorial illustrations. Keep them separate from listing photos.
- The source demo claims 30+ years of experience, 1,200+ monthly property deals, 2x rent and sale properties and 100% verified listings. These remain unconfirmed. Review supporting evidence before publishing claims or badges.
- The existing admin and lead storage are browser-local demo tools. Changes in one browser do not update other visitors. No new access controls, submission endpoint or shared database were added. Visitors can optionally keep a lead in this browser. WhatsApp opens a draft that requires the visitor to send it. A locally saved draft does not confirm delivery.
- The original indexing configuration is unchanged. Keep the demo disclosure until the client approves the production content and deployment.

