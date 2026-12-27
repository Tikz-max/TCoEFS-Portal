/** The Centre's own photographs, chosen by subject for programmes and courses. */
const P = (name: string) => `/images/field/${name}.webp`;

const PROGRAMME_PHOTOS: Array<[RegExp, string]> = [
  [/livestock|animal|goat|sheep/, P("pen-goats")],
  [/disaster|risk/, P("farm-rows")],
  [/climate/, P("greenhouse")],
  [/gender|rural/, P("postharvest-prep")],
  [/communicat|extension/, P("lecture")],
  [/mba|agribusiness/, P("broilers")],
  [/econom/, P("postharvest-sorting")],
  [/seed/, P("grain-in-hands")],
  [/protection|pest/, P("farm-evaluation")],
  [/sustainable agriculture|food security/, P("planting-team")],
];

const COURSE_PHOTOS: Array<[RegExp, string]> = [
  [/livestock|animal|goat|sheep/, P("sheep-weighing")],
  [/poultry|broiler/, P("broilers")],
  [/dairy|milk/, P("dairy-visit")],
  [/haccp|safety|processing|food/, P("postharvest-prep")],
  [/irrigation|water/, P("greenhouse")],
  [/climate/, P("farm-tour")],
  [/harvest/, P("postharvest-sorting")],
  [/crop|seed|soil/, P("farm-evaluation")],
  [/business|market|econom/, P("workshop-certificate")],
  [/lab|research/, P("pipette")],
];

const pick = (list: Array<[RegExp, string]>, text: string, fallback: string) =>
  list.find(([test]) => test.test(text.toLowerCase()))?.[1] ?? fallback;

export const programmePhoto = (title: string) => pick(PROGRAMME_PHOTOS, title, P("students-lab"));
export const coursePhoto = (text: string) => pick(COURSE_PHOTOS, text, P("classroom"));
