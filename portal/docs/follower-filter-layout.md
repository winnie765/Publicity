# Followers filter layout review
Reviewed 3 December 2026.

The Followers-only CSS flattened both `.date-filter` and `.date-filter-fields` using `display: contents`. The reporting-month controls, individual dates and Quick Filter consequently became unrelated cells in the account-filter grid. That produced uneven row heights, displaced account fields and wrapped navigation buttons.

The fix removes those competing overrides and reuses the Executive Dashboard's `.filters`, `.filters-top-row`, `.filter-dropdown`, `.reset` and shared `DateRangePicker`. Followers has two account fields instead of the dashboard's three, so its top row uses two equal columns and an automatic Reset column. The original date-range groups remain intact. Desktop month navigation is horizontal; tablet uses a full-width month picker above two equal navigation buttons; mobile stacks controls. Input styles, borders, label typography and spacing come from the existing shared design.

The shared date component has an optional styled-month-picker presentation, enabled for Followers only. Other pages retain their existing default rendering. It reuses the existing MonthPicker. Empty filter selections open in the current Singapore year rather than the component's maximum supported year. Opening the reporting-month control closes an open start/end calendar, preventing overlapping popups. Date parsing, presets, month shifting, filtering and follower calculations are unchanged.

Modified files: app/facebook-followers-panel.tsx; app/follower-overview.css; app/date-picker.tsx; app/month-picker.tsx; lib/user-guide.ts; scripts/test-monthly-followers-browser.mjs; this report.

Verification: date-filter, follower-presentation, monthly-follower and User Guide regressions pass. TypeScript and production builds pass. Focused ESLint has no errors and three pre-existing modal-effect dependency warnings in the Followers panel. Browser fixture tests cover Platform, Brand, reporting month, Previous/Next Month, manual start/end dates, Last Month Quick Filter and Reset, plus account/date-row alignment and record-saving regression. Final browser verification also passes responsive alignment at 1440/768/390 pixels, stacked mobile month controls, balanced tablet navigation, calendar popup overlap prevention, and no runtime errors or page overflow. Desktop account fields, month-navigation bottoms and start/end date fields have zero-pixel alignment differences in fixture measurements. All writes use isolated fixtures; no production data, database schemas or engagement calculations were changed.

## Screenshots
- [Before desktop](../.sites-runtime/follower-filter-layout/before-overview-1440.png)
- [After desktop](../.sites-runtime/follower-filter-layout/after-overview-1440.png)
- [Before tablet](../.sites-runtime/follower-filter-layout/before-overview-768.png)
- [After tablet](../.sites-runtime/follower-filter-layout/after-overview-768.png)
- [Before mobile](../.sites-runtime/follower-filter-layout/before-overview-390.png)
- [After mobile](../.sites-runtime/follower-filter-layout/after-overview-390.png)

Deploy through the existing source/Vercel workflow. No new environment settings, dependencies or database migration are needed. npm is unavailable here; equivalent package commands were executed directly with the bundled Node binary.
