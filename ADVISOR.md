# Property search demo

Open [guided search](http://127.0.0.1:3107/#guided-search), [AI Property Advisor](http://127.0.0.1:3107/#advisor) or [both choices on the homepage](http://127.0.0.1:3107/#dream-home) while the local preview is running. These links work on the preview computer.

## Guided search

Choose Buy or Rent, select a property type, set an area and budget, then pick a lifestyle priority. Available priorities come from features in matching records. The results link retains these filters in the catalogue and map. The 30-second headline describes the intended interaction length. There is no countdown.

## Roman Urdu and English

The AI button is also on the listings and map pages. Try “Karachi mein 3 bed flat chahiye, budget 3 crore tak, parking bhi ho”. The sample inventory includes a matching apartment in Gulshan-e-Iqbal. Remove a filter to broaden results or edit the request to try another search.

The server sends the submitted search text to Groq for [structured extraction](https://console.groq.com/docs/structured-outputs) with openai/gpt-oss-20b. Keep personal information out of the query. The application does not save prompts. The browser matches the returned filters against available listings including local admin changes. Flat and Apartment are grouped for natural language search. Bedrooms and bathrooms are minimums. A specified area size matches the same unit. The app shows the interpreted filters because uncommon spelling, complex alternatives and ambiguous amounts can be misunderstood. Listing facts and prices come from the inventory. If the service is unavailable, use guided search.

## Floating chat

Open [the chat](http://127.0.0.1:3107/#chat) on the local preview. The advisor asks one missing detail at a time and shows a review before opening results. Buyers can skip optional questions, edit their criteria or ask to see matches. A fresh “property” request starts a new brief. Buttons and exact short answers work locally. Free-form messages go to Groq with up to three recent exchanges, the active filters, and brief public facts for the current listing or the first two matches. Leave out personal information. Quick buttons for city, purpose, office and listing details use local data. The browser retains up to 12 exchanges in memory until reset or reload. Only the catalogue determines matching cards. Confirm AI answers with the agency. If the provider rate-limits chat, wait for the retry countdown.

## Configuration

Use GROQ_API_KEY in the server environment. During development use the ignored .env.local file at the project root and restart Next.js after changing the value. Keep it out of public variables and version control. Replace any key previously shared in chat through [Groq API keys](https://console.groq.com/keys) before external use.

The demo endpoint allows 15 requests per minute per server process with a 400-character query limit. For public use configure shared rate limits, provider spending controls and a privacy notice for search processing. The demo has no shared listing database. No external deployment is required for local testing.
