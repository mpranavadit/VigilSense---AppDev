# New UI/UX design system — setup

Files added/replaced (drop into your existing project at the same relative paths):

```
src/theme/tokens.ts           design tokens: color, type scale, spacing
src/types/fatigue.ts          shared types (now includes ConnectionState)
src/lib/supabase.ts           unchanged in behavior, matches your README
src/components/StatusHero.tsx     full-bleed status band (the screen's hero)
src/components/MetricTile.tsx     HRV / EDA / motion tile
src/components/ReadingHistory.tsx horizontal recent-readings strip
src/screens/DashboardScreen.tsx   wires it all together + realtime subscription
```

## One new dependency to install

The design uses two typefaces with distinct jobs — Manrope for UI/status text,
IBM Plex Mono for the numeric HRV/EDA/motion readouts so they read as measured
instrument data rather than decoration:

```bash
npx expo install @expo-google-fonts/manrope @expo-google-fonts/ibm-plex-mono expo-font
```

Everything else (Supabase client, AsyncStorage, realtime) already matches what's
in your `package.json` — no changes needed there.

## What changed structurally

- The status card is no longer a boxed card — it's a full-bleed, color-tinted
  band at the top of the screen, so the state (Normal / Elevated / Alert) is
  legible before you've focused on any individual element. This matters most
  exactly when it's needed most: a quick glance mid-shift.
- Every status also has a plain-language line ("Consider a break now...") —
  never color alone carrying the signal.
- HRV / EDA / motion sit in one row separated by hairlines, not three
  identical rounded cards with matching shadows.
- The only animation is a soft crossfade on the hero when a new reading
  changes the status. Nothing else moves.
- `ConnectionBadge` now distinguishes live / connecting / offline so you can
  tell a quiet dashboard from a disconnected one.

## Next step if you want it

`ReadingHistory` currently renders bars by status color + height. If you'd
like the mini-history to show real HRV trend rather than just status,
I can wire the bar height to a normalized HRV value instead.
