# Design

## Decisions

### 1. Flexbox gives the board the height that is left

The page is already a column at least `100dvh` tall. Each level down to the row window is a flex column that grows, and the row window has `flex: 1 1 0` with a minimum of 2 rows. The window therefore takes what is left and never pushes the page. When even 2 rows do not fit, the page grows past the screen and scrolls. No script measures the page.

The core gives the board a growing flex column. A board that wants the space sets `flex: 1` on its root. Another board keeps its own height.

The two `<fieldset>` elements that lock the board use `display: contents`, so they take no part in the layout. Browsers differ in how a fieldset passes on its height.

### 2. Whole rows, down to the totals

The sheet measures its window with a `ResizeObserver`. It divides the height by the base row height to get the number of rows that fit, and stretches the rows a little so that they fill the window exactly. Empty rows fill the rest.

After each turn, and when the window changes size, it scrolls to the newest round. It does not do this while the user is looking at older rounds.

### 3. The 3 and 10 row windows are gone

They existed to keep the page short. With them go the wheel, touch, and key handling that grew the window, and the code that moved the page when it shrank.
