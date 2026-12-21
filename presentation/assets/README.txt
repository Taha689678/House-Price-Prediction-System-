PRESENTATION ASSETS
===================

FONTS (install before opening the PowerPoint)
The deck uses Playfair Display (headings) and Manrope (text). If they are not
installed, PowerPoint substitutes other fonts and some text may move.
On Windows: open the "fonts" folder, select all .ttf files, right-click > Install.
Then restart PowerPoint. Licence: SIL Open Font License (files in that folder).

CHARTS (charts/)
Drawn from the real cleaned training data (dataset/processed/listings_2026.csv)
and backend/saved_models/model_metadata.json, model 2.0.0.
- price_vs_area.png          used on slide 6
- listings_by_city.png       same data as the editable chart on slide 4
- median_price_by_city.png   same data as the editable chart on slide 6
- model_comparison_cv_mae.png same data as the editable chart on slide 8
The charts on slides 4, 6 and 8 are native PowerPoint charts: right-click >
Edit Data to change them.

SCREENSHOTS (screenshots/)
Captured on 21 December 2026 from the running application (FastAPI backend +
React frontend, model 2.0.0). The prediction shown is a real API response:
Lahore, DHA Defence, House, 10 marla, 4 bedrooms, 4 bathrooms
-> PKR 50,594,632 (5.06 crore), likely range 3.74 to 6.81 crore.

PHOTOGRAPHS (photos/)
From Unsplash under the Unsplash License, the same files the web app uses
(see frontend/public/photos/CREDITS.md). Illustrative, not properties in the data.
- villa-night   Igor Savelev       https://unsplash.com/photos/hnFmQgrmLt4  (slide 1)
- islamabad     FayAz MirZa        https://unsplash.com/photos/46BJgo685So  (slide 2)
- courtyard     Alvaro Riestra     https://unsplash.com/photos/ym2uwKruG7A  (slide 12)

ANIMATIONS
Native PowerPoint animations and Fade transitions. Each slide builds itself
automatically when it appears (no extra clicks): titles float in, steps and
diagrams fade in left to right, charts wipe in from the left, and the photographs
on slides 1, 2 and 12 push in very slowly. Animated number count-ups are not a
native PowerPoint feature, so numbers fade in instead. The PDF shows the final
state of each slide without motion.
