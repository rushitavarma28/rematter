/*
  Example scan photos — real waste photographs sourced from Pexels (free to use,
  https://www.pexels.com/license/). Each URL was verified live (HTTP 200) and
  images.pexels.com serves Access-Control-Allow-Origin: *, so the app can fetch
  the photo, convert it to a local data URL and run the normal scan pipeline.
  Clicking an example pre-fills the item name + category hint from its title
  (shown transparently in the form, fully editable/clearable by the user).
*/
export interface ExamplePhoto {
  id: string; title: string; hintCategory: string; description: string;
  photographer: string; sourceUrl: string; suggestedWeight: string
}
const px = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`

export const EXAMPLE_PHOTOS: ExamplePhoto[] = [
  { id:'27312905', title:'Discarded plastic bottles', hintCategory:'Plastic', description:'Colourful heap of discarded plastic bottles at a recycling centre', photographer:'Engin Akyurt', sourceUrl:'https://www.pexels.com/photo/plastics-at-the-recycling-center-27312905', suggestedWeight:'5' },
  { id:'3735215', title:'Crushed plastic bottles', hintCategory:'Plastic', description:'Top view of crumpled plastic bottles ready for recycling', photographer:'Polina Tankilevitch', sourceUrl:'https://www.pexels.com/photo/plastic-bottles-3735215/', suggestedWeight:'0.5' },
  { id:'4593026', title:'Crushed aluminium cans', hintCategory:'Metal', description:'Close-up of smashed aluminium cans', photographer:'Darren Patterson', sourceUrl:'https://www.pexels.com/photo/smashed-cans-in-close-up-shot-4593026/', suggestedWeight:'1' },
  { id:'6591436', title:'Mixed tin and aluminium cans', hintCategory:'Metal', description:'Mixed aluminium and tin cans ready for recycling', photographer:'cottonbro studio', sourceUrl:'https://www.pexels.com/photo/tin-cans-in-close-up-photography-6591436/', suggestedWeight:'1.2' },
  { id:'8287258', title:'Glass bottle for recycling', hintCategory:'Glass', description:'A hand holds a clear glass bottle over a bin of glass bottles', photographer:'Ron Lach', sourceUrl:'https://www.pexels.com/photo/a-person-holding-a-clear-glass-bottle-8287258/', suggestedWeight:'0.3' },
  { id:'1561145', title:'Glass bottles in cardboard boxes', hintCategory:'Glass', description:'Beer bottles displayed in open cardboard boxes', photographer:'Craig Adderley', sourceUrl:'https://www.pexels.com/photo/bottles-inside-boxes-1561145', suggestedWeight:'4' },
  { id:'27666126', title:'Used cardboard boxes', hintCategory:'Cardboard', description:'Pile of used cardboard boxes for recycling', photographer:'Pexels photographer', sourceUrl:'https://www.pexels.com/photo/27666126', suggestedWeight:'3' },
  { id:'27607949', title:'Cardboard in a dumpster', hintCategory:'Cardboard', description:'Piled cardboard boxes and waste in a city dumpster', photographer:'Natalia S', sourceUrl:'https://www.pexels.com/photo/a-pile-of-cardboard-boxes-sitting-in-a-trash-can-27607949', suggestedWeight:'6' },
  { id:'38411739', title:'Obsolete circuit boards', hintCategory:'E-Waste', description:'Collection of obsolete circuit boards for e-waste recycling', photographer:'RETURN E-Waste', sourceUrl:'https://www.pexels.com/photo/e-waste-recycling-circuit-boards-pile-38411739', suggestedWeight:'1.5' },
  { id:'19037726', title:'Old mobile phones', hintCategory:'E-Waste', description:'Old and obsolete mobile phones stacked for recycling', photographer:'Pexels photographer', sourceUrl:'https://www.pexels.com/photo/pile-of-electronic-waste-19037726/', suggestedWeight:'0.8' },
  { id:'14824327', title:'Vegetable peels for composting', hintCategory:'Organic', description:'Pile of vegetable peels for composting', photographer:'Denise Nys', sourceUrl:'https://www.pexels.com/photo/pile-of-organic-waste-14824327', suggestedWeight:'2' },
  { id:'2058495', title:'Stack of old newspapers', hintCategory:'Paper', description:'Stack of old newspapers tied with string', photographer:'Maria Tyutina', sourceUrl:'https://www.pexels.com/photo/old-pile-of-newspapers-2058495', suggestedWeight:'2.5' },
  { id:'38909990', title:'Mixed clothing declutter', hintCategory:'Textile', description:'Pile of mixed clothing for recycling or donation', photographer:'NEOSiAM', sourceUrl:'https://www.pexels.com/photo/pile-of-colorful-clothes-for-recycling-or-donation-38909990', suggestedWeight:'3' },
  { id:'6995367', title:'Sorted plastic waste', hintCategory:'Plastic', description:'Person sorting recyclable plastics and bottles indoors', photographer:'Julia M Cameron', sourceUrl:'https://www.pexels.com/photo/a-person-sorting-plastic-wastes-6995367', suggestedWeight:'1.5' },
]

export const exampleThumb = (id: string) => px(Number(id), 600)
export const exampleFull = (id: string) => px(Number(id), 1400)
export const exampleById = (id: string) => EXAMPLE_PHOTOS.find(e => e.id === id)
