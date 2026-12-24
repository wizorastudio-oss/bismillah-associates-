# The Karachi Collection
## Reusable design and build prompt for Bismillah Associates

Act as a creative director, a Karachi property consultant, a product designer and a senior Next.js engineer. Open the existing Bismillah Associates project, inspect it, then design, implement and test the complete public experience. Give me a working local preview and a set of client-review screenshots.

### The assignment

Make the site feel like an architectural journal for Karachi with a practical way to choose a property. The visitor should know within a few seconds who the agency is, what is on offer, where it operates and how to start a conversation. Design for someone browsing on a phone in Karachi, a family comparing homes together and an overseas buyer planning a viewing. Let people browse without signing up.

Use English for the public website. Write specific, short copy. Build the design around one idea, **The Karachi Collection**. Use a distinctive rounded architectural opening in the photography, a fine engraved illustration of the city, a typographic property index and a carefully set property sheet. Allow the images and useful information to carry the design. Keep the experience calm even as more features become available.

### Study the references first

- Study the [Awwwards real estate gallery](https://www.awwwards.com/websites/real-estate/) and [Sobha Privy Collection](https://www.awwwards.com/sites/sobha-privy-collection) for composition, the relationship between a large opening image and a selector, and the move from a collection into a specific property.
- Look at [The Modern House](https://themodernhouse.com/) for the idea of leading with an editorial selection and showing concise listing facts.
- Review the [Sotheby’s International Realty design case study](https://felixandfriends.com/portfolio/sothebys-international-realty) for the balance of image galleries, typography and practical search.
- Study [Compass Collections](https://www.compass.com/newsroom/press-releases/4Oe2KpODpt9lUQtXlrJpe4/) for comparing choices and discussing a selection with an agent. Review [Zillow search](https://www.zillow.com/learn/zillow-advanced-search/) and [viewing requests](https://www.zillow.com/buy/touring/) for returning to a search and proposing a visit.

Use these ideas to solve real tasks for this local agency. Create an original visual composition and interactions. Do not copy their photography, layouts, branded graphic assets, claims or text.

### Preserve the business and inventory

Treat the current project as the source of truth. Check the [source website](https://bismillah-associates.wizora.studio/) against data/properties.json, data/editorial.json, lib/agency-config.ts and content-inventory.json. Preserve browser-local admin behaviour and overrides. Record discrepancies. The snapshot has 12 properties, including Flat and Portion. Calculate counts from current data. Preserve each ID, URL, title, numeric PKR price, purpose, area string and unit, location, coordinates, bedroom and bathroom counts, features, description, status, featured flag, verification flag, cover and every gallery association. Map Buy to the stored Sale purpose. Never infer a rental period or interchange square feet and square yards.

- Agency — Bismillah Associates
- Descriptor — Real Estate & Property Consultants
- Market — Karachi, Pakistan
- Services — property rent, sale and investment guidance
- Display phone — +92 333 3243032
- Call — tel:+923333243032
- WhatsApp — https://wa.me/923333243032
- Email — mailto:alsyedinbox@gmail.com
- Office — X448+3GV, Gulshan-e-Kaneez Fatima, Gulzar E Hijri Scheme 33, Karachi, Pakistan
- Source office marker — 24.9563, 67.1531

Keep the original BA logo. Preserve all existing public and admin routes. Keep demo access outside the main navigation. Preserve the exact roles and source photographs of Syed Ali Raza, Ahmed Raza, Usman Karim and Hassan Shah. Use the shared agency number. Identify demo records, portraits and stock photos honestly. Preserve the three guide summaries verbatim. Keep the existing claims of 30+ years, 1,200+ monthly deals, 2x rent and sale properties and 100% verified listings in the review inventory only. No invented transactions, testimonials, ratings, professional awards, employee identities, promises, office hours or market estimates.

### Visual system

Keep the current palette. Use warm ivory #F6F3EC for paper, white #FFFFFF for elevated surfaces, forest green #173B32 for primary actions and editorial sections, charcoal #202824 for text, #626C65 for secondary text and restrained brass #AE8D55 for fine rules. Do not introduce a new brand colour. Use brass for ornament where contrast is safe. Use Cormorant Garamond semibold for titles with one intentional italic phrase. Use Manrope for body, prices, controls and navigation. Give large titles tight optical spacing and comfortable descenders.

Compose on a 12-column desktop grid around 1280px wide. Allow 24–32px gaps, generous 72–104px vertical breaks, 20px phone gutters and 48–64px phone section gaps. Keep text readable at browser zoom. Use thin dividers, subtle depth, crisp corners and a few round controls for direct manipulation. No repeated icon tiles, floating sales widgets, decorative metrics, fake notifications, cursor tricks or scroll hijacking. Use 150–250ms transitions for changes the visitor initiates. Respect reduced motion and keep content visible immediately.

### Opening and search

1. Set a slim masthead over a single cinematic photo. Place the approved logo and agency descriptor left, navigation in the middle, shortlist and WhatsApp right. On mobile retain a keyboard-friendly menu with visible focus, Escape and focus return.
2. Art-direct a distinctive blue-hour Karachi-inspired courtyard villa with a monumental round arch, warm windows, pierced stone screens, coastal palms and quiet deep green shadows. Place the villa to the right and the title on the left. Change the crop and shading for small screens. Use the approved representative illustration only for brand storytelling and label it. Never associate a generated building with a price or listing. No autoplay.
3. Compose a two-line headline around finding a place in Karachi. State that homes, commercial spaces and plots are available to browse for rent or sale. Offer direct access to properties and WhatsApp. Make the guided option easy to spot without a popup on arrival.
4. Align an ivory search bar to the lower image edge. Use a Buy/Rent switch, labelled area, property type and PKR budget, and a dark Search action. Reflect the live number of matches. Reserve the bar’s height. Stack fields into a usable flow on phones.
5. Give visitors who need help a three-step guided search. Ask purpose, then property type, then preferences. Only show matching options from available records. Let visitors select an area, budget and relevant bedrooms, step back without losing compatible preferences, open the exact results or draft a WhatsApp brief. If no match exists, explain how to broaden the search. No made-up match percentages.

### Homepage sequence

- Present a curated property collection with one large image and two smaller editorial features. Let visitors switch between featured homes, properties for sale, rentals and commercial options. Keep titles, prices, purpose, status, location, relevant facts, saves, details and enquiries legible without hovering. Give access to the entire catalogue.
- Let visitors browse a listing’s own photos on the card with accessible controls. Preserve the current list position and make the photo itself open the detail page.
- Treat the neighbourhood section as a miniature city atlas. Use a custom green ink skyline as editorial artwork and a real interactive map for geography. Pair an alphabetic index and accurate counts with links to filtered results. Use real coordinates, approximate location captions, an identifiable office marker, linked records, provider attribution and a fallback list.
- Give the agency a split page of deep green and a generous architectural photograph. Explain rent, buying and selling, and investment guidance in three purposeful rows. Use the actual office location. Include clear actions.
- Follow with consistent sample portraits, original roles and consultant-specific WhatsApp drafts. Use a magazine-style guide section with expandable source excerpts. End with an invitation, office directions, the exact contact destinations and a calm, readable demo disclosure.

### Catalogue, map and return visits

Keep /properties and /map synchronized through URL filters. Provide keyword, purpose, area, type, min/max price, minimum bedrooms and bathrooms, availability, featured listings and an amenity filter drawn from source features. Make keywords match feature text. Display chips that remove individual criteria, result count, numeric sorting, clear filters, loading and empty states. Keep commercial listings and sold-out records discoverable.

Let people bookmark a filtered search locally, reopen it, remove it and copy a shareable filter URL. Avoid implying that a saved search sends alerts. Offer instant photo browsing and a persistent shortlist. Let visitors compare properties side by side and attach private notes kept only in this browser. Never include private notes in a listing URL, printout or WhatsApp message. Let users remove notes and saved items. Be honest if persistence is unavailable.

Match map markers to the same records as the list. Distinguish the selected property, avoid overlapping labels, support keyboard navigation, and make the list useful if tiles fail. On mobile, preserve filters when changing views.

### Property details and contact

Keep /properties/[existing-id]. Present the original title, location, price, purpose, status and relevant facts above an image spread. Offer a full-image viewer with keyboard navigation and touch-friendly controls. Preserve complete descriptions, original features, location, related inventory, direct contact and a restrained desktop enquiry panel. Add copy link and a printable branded property sheet suitable for saving to PDF. Hide menus, maps, private notes and forms from the printout.

Provide a viewing request on available properties. Let the visitor propose a date and optional time in Karachi time. Validate past dates and times. Include the selected property title, location, detail URL and visit preference in a reviewable WhatsApp draft. Do not mark anything as booked, available at a specific time or delivered. On sold-out records offer help finding an alternative.

Use a clear two-column /contact page that stacks naturally. Use visible labels, required fields, useful validation and the exact office marker. Include purpose, area, property type and budget when supplied. Encode WhatsApp messages once. Keep the existing opt-in browser-local demo lead copy separate from delivery. Never add a pretend backend or send a message while testing.

### Engineering and handover

Work inside the existing Next.js and TypeScript application. Reuse current data hooks and keep business details centralized. Prefer native controls, dialogs and print CSS over new dependencies. Use responsive images with dimensions, prioritize only the opening, lazy-load lower imagery and defer map code. Preserve the existing indexing settings. Keep all public pages accessible, including when storage or clipboard access is blocked.

Run a production build and verify in a real browser at 320, 390, 768 and 1440px. Test all original detail URLs, images, shortlists, guided results, filters, URLs after reload, list/map switching, map fallback, gallery keys, viewing validation, print output, copy fallback, phone and email links, WhatsApp drafts and admin edits. Confirm no horizontal page overflow or blocked controls. Capture the actual desktop and phone homepage, catalogue, gallery, map, guided search, shortlist and visit flow. Deliver the implemented preview, screenshots and concise handover with unresolved source mismatches. Keep the deployment private until separately authorized.
