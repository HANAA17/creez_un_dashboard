# Morocco explainer — « One country. Two coasts. »

Final video: `out/morocco_explainer_9x16.mp4` (1080×1920, 30 fps, 71.8 s, H.264 + AAC) · subtitles: `out/morocco_subtitles_en.srt` (also burned in).

## Script (English narration, timings from the real audio)
| # | Time | Voice-over | Visuals / map animation | On-screen text |
|---|------|-----------|--------------------------|----------------|
| 1 | 0.4–8.8 | Only one country in Africa touches both the Atlantic Ocean and the Mediterranean Sea. This is Morocco. | Globe over Africa → zoom to Morocco; Africa tinted, both coasts pulse, Morocco lights up + flag | ONE COUNTRY. TWO COASTS. / MOROCCO |
| 2 | 8.8–18.2 | It sits at Africa's north-western corner, just fourteen kilometres from Europe. That narrow gap is the Strait of Gibraltar. | Zoom to the strait; measuring line between the closest points (measured on the map data: 14.8 km, sources quote ≈14.3 km) | JUST 14 KM / STRAIT OF GIBRALTAR |
| 3 | 18.2–29.8 | Whoever crossed it shaped history. Phoenician traders built ports here nearly three thousand years ago. Later, Rome ruled the north as Mauretania Tingitana. | Pull-back; Lixus, Tingis, Mogador markers; hatched approximate Roman province | PHOENICIAN PORTS / ROMAN PROVINCE |
| 4 | 29.8–36.1 | In seven eleven, Tariq ibn Ziyad led an army across the strait into Iberia. | Animated arrow Tangier → Gibraltar → Córdoba → Toledo | 711 |
| 5 | 36.1–49.1 | Then came dynasties. The Idrisids founded Fez in seven eighty-nine. Almoravids, Almohads, Saadians followed, and the Alaouites have ruled since sixteen sixty-six. | City markers + animated timeline | 789 · 1070 · 1147 · 1549 · 1666 |
| 6 | 49.1–60.8 | Inside, the land is dramatic. The Atlas Mountains rise to four thousand one hundred sixty-seven metres at Toubkal, and to the south, the Sahara begins. | Atlas ranges, Toubkal, Sahara shaded | TOUBKAL 4,167 m / SAHARA |
| 7 | 60.8–71.8 | Independent again since nineteen fifty-six, Morocco remains a bridge between continents, where two seas and thousands of years of history meet. | Pull-back, connection arrows, end card | 1956 INDEPENDENCE / MOROCCO |

## Facts to double-check before publishing (my own verification is from memory, not a fresh source check)
- Only African country with both Atlantic and Mediterranean coasts.
- Dates: 711 (Tariq), 789 (Fez, Idris I; some sources say 808, Idris II), 1070 Marrakech founded, 1147 Almohads take Marrakech, 1549 Saadians take Fez, 1666 Alaouites, 1956 independence, Toubkal 4,167 m.
- "From c. 800 BC" for Phoenician ports and the Tingitana extent are approximations (labelled as such).

## Politics: Western Sahara
Default geometry is Natural Earth (international convention): Western Sahara is a muted, dashed, unlabeled territory south of Morocco.
For the Moroccan national-map convention, render with `render.html?merge_ws=1` (edit `frames.mjs`) and re-run the pipeline.

## Pipeline (all in `build/`)
`tts.py` (Kokoro TTS, voice bm_george) → `prep.py` (Natural Earth data) → `render.html` + `frames.mjs` (d3-geo canvas, Playwright) → `audio.py` (synth music + SFX) → `assemble.sh` (ffmpeg).
