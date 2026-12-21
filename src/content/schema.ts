// What the deli owner may change on this website from the dashboard (Website
// page). The starter owns the design; the engine owns the menu, prices,
// hours, delivery areas, ordering and every order number. Fictional
// business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });

export const RYE_CONTENT = defineSiteContent({
  starterId: 'deli-ryecounter',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and colour',
      description: 'How the deli appears in the header, the footer and the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Deli name', help: 'Shown in the header, the footer and the browser tab.', default: 'The Rye Counter', maxLength: 40, required: true },
        { id: 'brand.place', kind: 'text', label: 'Neighbourhood', help: 'A few words beside the name, like a street or a district.', default: 'Ohio City · Cleveland', maxLength: 50 },
        {
          id: 'brand.accent', kind: 'color', label: 'Action colour', help: 'Used for what a customer can press: the order buttons, chosen options and the number ticket. White text must stay readable on it.',
          default: '#a61e26', contrastWith: '#ffffff', minContrast: 4.5,
          options: ['#a61e26', '#1f5c45', '#24407a', '#2b2b2b'],
        },
      ],
    },
    {
      id: 'top',
      label: 'Top of the home page',
      description: 'The home page opens with this, then the menu.',
      fields: [
        { id: 'top.sign', kind: 'toggle', label: 'Show the now-serving sign', help: 'The lit sign at the top shows the pickup time your ordering settings give, or when ordering opens again. Off, a plain line says the same.', default: true },
        { id: 'top.headline', kind: 'text', label: 'Headline', default: 'Sliced to order. Piled on rye.', maxLength: 44, required: true, help: 'Short: it is set very large, in capitals.' },
        {
          id: 'top.intro', kind: 'longText', label: 'Welcome text', help: 'Two sentences under the headline: what you make and how people get it.', maxLength: 240,
          default: 'Corned beef and pastrami brined and steamed here, sliced the minute your order comes in. Pick it up at the counter on Lorain Yard, or we bring it across the West Side.',
        },
        {
          id: 'top.photo', kind: 'image', label: 'The sandwich',
          help: 'Upright (4:5): one sandwich cut in half, the cut side to the camera, so people see what is inside.',
          minWidth: 1000, aspectRatio: 4 / 5, altRequired: true, required: true,
          default: photo('photos/hero.jpg', 'A corned beef sandwich on seeded rye cut in half, the halves stacked with their cut faces forward, on white deli paper against pale green tiles', 1600, 2000),
        },
      ],
    },
    {
      id: 'notice',
      label: 'Note over the menu',
      description: 'One line for a special, a holiday or news. Switch it off when there is nothing to say.',
      visibility: 'notice.show',
      fields: [
        { id: 'notice.show', kind: 'toggle', label: 'Show the note', help: 'Turn off to hide the note above the menu without losing its words.', default: true },
        { id: 'notice.label', kind: 'text', label: 'Tag', help: 'One or two words in the note’s badge, like “Today” or “New”.', default: 'Trays', maxLength: 16 },
        { id: 'notice.text', kind: 'text', label: 'Message', help: 'One sentence: what is new and when.', default: 'Feeding a meeting? Order a sandwich tray a day ahead and choose the time it arrives.', maxLength: 110, required: true },
      ],
    },
    {
      id: 'story',
      label: 'The “Counter” page',
      description: 'The story page, also previewed on the home page. Four or five steps read best.',
      fields: [
        { id: 'story.title', kind: 'text', label: 'Heading', default: 'Ten days in brine. Sliced in ten seconds.', maxLength: 60, required: true },
        {
          id: 'story.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences above the steps: what makes your deli yours.', maxLength: 360,
          default: 'Nothing on the counter is sliced ahead. The brisket waits whole in the steam box until your order comes in, then goes to the machine.',
        },
        {
          id: 'story.steps', kind: 'list', label: 'Steps', help: 'In the order they happen. Up to six.', itemLabel: 'Step', min: 1, max: 6,
          fields: [
            { id: 'title', kind: 'text', label: 'Title', default: '', maxLength: 36, required: true },
            { id: 'text', kind: 'longText', label: 'Text', default: '', maxLength: 220 },
          ],
          default: [
            { title: 'Brined ten days', text: 'Whole briskets sit in salt, sugar, garlic and pickling spice in the walk-in for a week and a half.' },
            { title: 'Rubbed and smoked', text: 'The pastrami gets a crust of cracked pepper and coriander and a long, low smoke out back.' },
            { title: 'Steamed until soft', text: 'Every morning the briskets go into the steam box for hours, until a fork goes in without a push.' },
            { title: 'Sliced on your order', text: 'When your order prints, the brisket goes on the slicer and comes off thin and warm, straight onto the rye.' },
            { title: 'Rye from our oven', text: 'Seeded rye, marble and pumpernickel come out of the oven before we open, so the bread is never more than a day old.' },
          ],
        },
        {
          id: 'story.slicer', kind: 'image', label: 'The slicer', help: 'Wide (3:2): the slicer or the counter at work. Also shown on the home page.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/slicer.jpg', 'A steel slicer cutting thin slices from a pastrami brisket onto white deli paper', 2000, 1333),
        },
        {
          id: 'story.bread', kind: 'image', label: 'The bread', help: 'Upright (4:5), at the end of the page: your bread, the counter or a finished sandwich.', minWidth: 900, aspectRatio: 4 / 5, altRequired: true,
          default: photo('photos/rye.jpg', 'Seeded rye loaves cooling on a wire rack, the front one sliced to show its crumb', 1200, 1500),
        },
      ],
    },
    {
      id: 'visit',
      label: 'The visit page',
      description: 'Hours, the address and delivery areas come from your restaurant settings. These are the words and the picture around them.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'Take a number. We’ll call it.', maxLength: 44, required: true },
        {
          id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the room. Leave an empty line between paragraphs.', maxLength: 500,
          default: 'Orders placed online skip the line: they wait on the shelf at the end of the counter, bagged and labelled with your order number.\n\nIf you would rather eat here, there are eight stools along the window and a counter full of mustard.',
        },
        { id: 'visit.parking', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Free parking behind the building. Two blocks from the West 25th rapid station.', maxLength: 120 },
        {
          id: 'visit.image', kind: 'image', label: 'The room', help: 'Wide (3:2): the room, the counter or the front door.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/room.jpg', 'The deli counter: a glass case of corned beef, pastrami, salami and salads under a steel counter with a slicer, against pale green tiles', 2000, 1333),
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      advanced: true,
      fields: [
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:hello@ryecounter.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'Allergens are listed on every item. Gluten-free bread is sliced on the same board as our rye: ask us if that matters to you.', maxLength: 140 },
      ],
    },
  ],
});
