# Sovereign

An alternate-history strategy game beginning in 2028. Take control of the United States in the solo campaign or rule different countries with up to three friends in Rival Nations. A quarter lasts three months. The solo campaign has no fixed end date.

## Run locally

For solo play, extract the archive and open `index.html` in a modern desktop browser. Keep the files together. For multiplayer, use the deployed HTTPS site. For local web testing, run `python3 -m http.server 8080` from the extracted folder and visit [localhost](http://localhost:8080/).

## Deploy to Cloudflare Pages from GitHub

1. Extract the ZIP. Upload the **seven extracted files** to the top level of your GitHub repository. The homepage must be at the root alongside the scripts, stylesheet and Capitol artwork.
2. In Cloudflare, open **Workers & Pages**, create an application, continue to **Pages**, and choose the option to import an existing Git repository.
3. Connect the GitHub repository and use these settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` or your repository's default branch |
| Framework preset | None |
| Build command | `exit 0` |
| Build output directory | `.` (the repository root) |
| Root directory | Leave at its default |
| Environment variables | None |

4. Deploy and open the resulting Pages URL. Commits pushed to the production branch update the game.

[Cloudflare static HTML guide](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/) · [Git integration guide](https://developers.cloudflare.com/pages/get-started/git-integration/)

## Multiplayer for 2–4 rival rulers

Open the same deployed site on each device using a current browser. Each player should use their own browser profile. The game remembers one guest seat per room in each browser profile.

1. Select **Multiplayer** on the map or from the menu. Choose a ruler name, a country and a path. All 199 countries and territories are selectable. Each can have one ruler. If your pick is taken, the lobby assigns a free one and you can change it before play.
2. One player chooses **10 years**, **20 years** or **Survival**, then **Host room**. Wait for **Room open**. Send the link or the 10-character code privately to up to three friends.
3. Each guest opens the link, chooses a country and presses **Join room**. Guests can also paste the link or code into the room field.
4. Check seats and use **Change your country or ruler** to revise your choices. The host selects **Start match**. New players cannot take a seat after play begins.
5. Make decisions in parallel. The host processes orders as they arrive. Select **End turn** to lock your orders. Use **Unready** to make more changes before everyone has finished. The host resolves the quarter once all surviving players are ready.

### Rules of play

- All players start in office, with the same base economy, army and starting age. Path bonuses, location and exports distinguish each government. The three opening decisions are exclusive to the solo campaign.
- Select **Diplomacy → Players**, choose a flag on the map or use the arrow next to a rival in the match room. Player trade, pacts and ceasefires require consent. The sender pays the cost even if refused. Reply in the match room within two quarters. A new proposal or an invasion unlocks the recipient's turn.
- Manage military commitments and stances each quarter. A human front has equal and opposite progress for both sides. Reaching +100 takes the enemy capital and eliminates that ruler. At −100 your own capital falls. An agreed ceasefire prevents another invasion for three years. Pacts contribute supporting strength.
- AI governments respond to your individual trade and diplomatic choices. Computer-controlled enemies can form coalitions. Active AI fronts and occupations are shared across the map. A rival cannot open another front against a government already engaged in one.
- Assassination, overthrow, default and failed succession can still end your dynasty. Eliminated players can watch the standings and use chat. The last surviving dynasty wins. At the 40- or 80-quarter deadline, the highest scoring survivor wins and an exact tie is a draw. Survival has no deadline. See **Match room → Victory & scoring** for the formula.

### Hosting and recovery

- The host's tab runs the match. Keep it open and awake, even if the host loses. Mobile browsers may suspend background tabs. There is no automatic migration to another player.
- If an active guest drops, the next quarter waits. Rejoin on the same site from the original browser profile using the same room code. For direct invites, request a new invite. The host can forfeit a disconnected player to continue without them.
- The host browser stores one multiplayer autosave separately from the solo slots. To pause, use **Match room → Save & close room**. After a host disconnect, use **Multiplayer → Resume hosted match** on the original device. Then have guests reconnect. Starting a replacement match overwrites the host save.
- Guest seat keys, host saves and the recent room code live in local browser storage. Clearing storage, changing the site address or ending a private browsing session can lose access. Solo JSON exports do not contain multiplayer saves.

### Connections and privacy

The website is static. Multiplayer uses WebRTC data channels between each guest and the host. The host maintains all nations, validates orders and sends each guest their own state and the public standings. Room chat is visible to everyone and the host save keeps the latest 35 messages. Play with trusted friends. A host controls the simulation and can inspect its data. Peers may see each other's network addresses.

Room codes use [PeerJS Cloud](https://peerjs.com/) for signaling and Google STUN for address discovery. Availability of those services and local network rules can affect connections. No account, API key, database or Cloudflare Worker is required for ordinary play.

- **If the code service is unavailable**, open **Direct invites & connection settings → Host with direct invites**. In the room, use **Create direct invite**. Send that text to one guest. They paste it into the direct invite field in Multiplayer, select **Generate reply** and send the entire reply back. The host pastes that reply and selects **Connect guest**. Repeat with a new invite for each guest. This skips the code service. Keep all tabs open throughout the exchange.
- **If a network blocks a direct connection**, an invite alone may not solve it. Supply a working TURN URL, username and temporary credential in connection settings on both sides before hosting or joining. The game includes no paid relay service. Credentials stay in memory in the tab. Never put credentials in the repository. See the [WebRTC TURN guide](https://webrtc.org/getting-started/turn-server).
- Players should all run the same build. After updating the repository, reload the site before opening a new room.

## Solo campaign

- **Rise to power**. Pick the Populist, General or Tycoon. Choose your ruler's name, starting age and difficulty. Three opening decisions determine who supports the new regime and what resources you inherit.
- **Overview**. Pick a national ambition and meet its conditions for consecutive quarters. Each new ruler can earn six honors. The single arrow advances a quarter and the double arrows advance up to a year, stopping for important decisions.
- **Economy**. Balance taxes, jobs, debt service, readiness and public services. Apply budget changes before leaving this screen. Advancing from Economy also adopts your current sliders. Unfunded deficits issue bonds automatically. Default at 215% debt to GDP ends the regime.
- **Society**. Track workers, officers, business and civil society. Pass laws or spend influence on public orders and personal security. Watch the two risk estimates each quarter. A coup or assassination ends the game even if you have an heir.
- **Diplomacy**. Select any country on the map or search by name, capital or export. Trade opens at +15 relations and closes below +10. Defense pacts need +60 and dissolve below +40. Up to 12 trade routes and 4 allies are available. Each route pays revenue. The first three sources of each commodity add economic or military benefits.
- **Military**. Select a foreign country and plan an invasion. Up to two fronts share your forces. Readiness, distance, fatigue, doctrine and coalition partners affect combat. At +100 choose annexation or treaty terms. At −100 you lose the front. If a coalition invades the United States and wins, you lose the campaign. Annexed countries can break away at zero local support.
- **Research**. Complete twelve projects across four branches. Their advantages last across generations.
- **Dynasty**. Name and mentor a successor. Public approval, stability, loyalty, preparation and wars affect the transfer. Natural death can occur from age 70 and is certain by 95. Voluntary abdication uses the same succession test. Without a successful heir, the dynasty ends. A new ruler needs a new heir.

Drag to pan. Scroll, pinch or use the zoom controls. Click the miniature world map to jump across the globe. Switch layers to see diplomatic ties, commerce or military threats. The map expansion button is available on narrow screens. Use the menu for the field guide and news history. On a keyboard use 1–7 for departments, Escape to return to the map, and Space to advance when the map has focus.

## Solo saves

The game autosaves locally and supports three manual slots. Use **Menu → Export save** before clearing browser storage or moving to a new device or hostname. Load the resulting JSON with **Import save**. Saves are tied to the current browser and site. Sound effects are optional. There are no accounts, analytics or remote services.

## Project layout

| File | Purpose |
| --- | --- |
| `index.html` | Entrypoint, layout and eagle emblem |
| `game.js` | Simulation, map renderer, controls, events and saves |
| `network.js` | Rival match rules, lobby, WebRTC connections and bundled PeerJS |
| `atlas.js` | Bundled vector geography, shaded relief, city labels and flag sprite |
| `style.css` | Interface, responsive layouts and embedded fonts |
| `capitol.webp` | Original generated campaign artwork |
| `README.md` | Setup, gameplay and required asset notices |

## Credits and scope

Political relationships, forces, economic figures and the events of 2028 onward are fictional gameplay assumptions. The map contains 199 playable countries and territories including the US. It simplifies borders, dependencies, disputed areas and small islands for play. The scenario makes no statement on sovereignty. Battles resolve at the country level.

Map made with [Natural Earth](https://www.naturalearthdata.com/), using public-domain 1:50m country, administrative boundary, lake, populated place and shaded relief data. Flags come from [flag-icons](https://github.com/lipis/flag-icons). Interface glyphs use [Lucide](https://lucide.dev/). The typefaces are Cinzel and IBM Plex Sans, bundled via Fontsource.

## Third-party notices

### flag-icons

```text
The MIT License (MIT)

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

```

### Lucide

```text
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

```

### Cinzel

```text
Copyright 2020 The Cinzel Project Authors (https://github.com/NDISCOVER/Cinzel)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

```

### IBM Plex Sans

```text
Copyright 2019 IBM Corp. All rights reserved. IBMPlexSans-Italic[wdth,wght].ttf: Copyright 2019 IBM Corp. All rights reserved.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

```


### peerjs

```text
Copyright (c) 2015 Michelle Bu and Eric Zhang, http://peerjs.com

(The MIT License)

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```


### @msgpack/msgpack

```text
Copyright 2019 The MessagePack Community.

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```


### eventemitter3

```text
The MIT License (MIT)

Copyright (c) 2014 Arnout Kazemier

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```


### peerjs-js-binarypack

```text
Copyright (c) 2012 Eric Zhang, http://binaryjs.com

(The MIT License)

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```


### webrtc-adapter

```text
Copyright (c) 2014, The WebRTC project authors. All rights reserved.
Copyright (c) 2018, The adapter.js project authors. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:

  * Redistributions of source code must retain the above copyright
    notice, this list of conditions and the following disclaimer.

  * Redistributions in binary form must reproduce the above copyright
    notice, this list of conditions and the following disclaimer in
    the documentation and/or other materials provided with the
    distribution.

  * Neither the name of Google nor the names of its contributors may
    be used to endorse or promote products derived from this software
    without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```


### sdp

```text
Copyright (c) 2017 Philipp Hancke

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
