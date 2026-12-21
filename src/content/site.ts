// What the starter keeps fixed. The owner edits the rest from the dashboard's
// Website page (./schema.ts); the menu, prices, hours, ordering rules and
// every order number come from the engine. Fictional business.
export const site = {
  starterId: 'deli-ryecounter',
  locale: 'en-US',
  /** The engine's menu categories shown as photographed cross-section cards (the rest are rows and tiles). */
  featureCategories: ['From the slicer'],
} as const;
