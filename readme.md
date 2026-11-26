# Data Doom: Clean the Table

A classroom game for Data Science Week. Doctor Doom has captured five heroes. Students free them by cleaning messy data tables, one level at a time. When all five heroes are free, Doom's mask lifts and the student's name is shown as the winner.

Part of the **Data Doom** event series (December, Christmas theme).

## How the game works

1. The student enters their name on the login screen.
2. Each level shows a messy table with 5 columns (Name, City, Age, Joined, Score) and a box describing the target format.
3. The student edits the cells to match the format, removes bad rows with the ✕ button, then presses **Check table**.
4. Wrong cells turn red. A message shows how many cells are still wrong, or if the row count is off.
5. A correct table frees one hero and unlocks the next level.
6. After level 5, the mask lifts and the student's name appears as the winner.

## Levels

| Level | Skill practised | Hero freed |
|---|---|---|
| 1 | Trimming spaces, fixing capitalisation | Iron Man |
| 2 | Removing units ("yrs"), converting dates from DD/MM/YYYY to YYYY-MM-DD | Captain America |
| 3 | Removing duplicate rows and rows with a missing name | Thor |
| 4 | New table with "22y", "May 3, 2024" and "82%" formats | Black Widow |
| 5 | All of the above together, plus a junk row | Spider-Man |

## Run it

No build step or dependencies. Open `data_doom_game.html` in any modern browser.

The page loads two fonts (Cinzel and Source Sans 3) from Google Fonts. Without internet access the game still works, using fallback fonts.

## Host it with GitHub Pages

1. Rename `data_doom_game.html` to `index.html`.
2. In the repository, go to **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select your branch (`master` or `main`) and the `/ (root)` folder, then save.
4. After a minute or two, the game is live at `https://<your-username>.github.io/<repository-name>/`.

## Customising

All level data is in the `LV` array inside the `<script>` section of the HTML file. Each level has:

- `t`: the level title
- `hero`: the hero's name and emoji
- `rules`: the lines shown in the target format box
- `messy`: the starting rows, written as `Name|City|Age|Joined|Score`
- `target`: the correct final rows, in the same format

To change the data, edit `messy` and `target` for a level. Keep `target` in the same row order the student should end up with.

## Known limits

- **Answers are in the page source.** The correct tables are stored in the HTML, so a student who views the source could find them. For a graded event, keep the repository private or host the game on a machine students can't inspect.
- **No saved progress.** The name and level progress live only in the open page. Refreshing the page returns to the login screen.
- **Checking is exact.** Cells are compared to the target after trimming spaces at the start and end. Double spaces inside a name count as wrong.

## Credits and notes

- Doctor Doom, the heroes and the MCU belong to their respective owners (Marvel). This project uses names and emoji only, with no official logos or artwork, and is intended for non-commercial educational use.
- Theme inspiration: Dune, Doctor Doom and Christmas, as part of the Data Doom event series.