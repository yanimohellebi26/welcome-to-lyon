/** Real photographs under free licences; docs/ASSET-CREDITS.md has the details. */
export const photos = {
  berges: {
    widths: [800, 1600],
    size: [1600, 800],
    alt: [
      'People walking and cycling along the Rhône at La Guillotière',
      'Des gens à pied et à vélo au bord du Rhône, à la Guillotière',
    ],
    author: 'Andrzej Otrębski',
    licence: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Lyon_Most_Guillotiere_1.jpg',
  },
  velov: {
    widths: [640, 1200],
    size: [1200, 900],
    alt: [
      'Vélo’v shared bikes near the universities, quai Claude Bernard',
      'Des Vélo’v près des universités, quai Claude Bernard',
    ],
    author: 'Chabe01',
    licence: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Station_Universit%C3%A9s_Lyon_III_Lyon_II_V%C3%A9lo%27v_Quai_Claude_Bernard_-_Lyon_VII_(FR69)_-_2026-03-07_-_1.jpg',
  },
  gradins: {
    widths: [640, 1200],
    size: [1200, 800],
    alt: [
      'People sitting on the steps by the Rhône in the sun',
      'Des gens assis sur les gradins au bord du Rhône, au soleil',
    ],
    author: 'Frachet',
    licence: 'CC BY-SA 3.0',
    page: 'https://commons.wikimedia.org/wiki/File:Lyon_quai_Rh%C3%B4ne_Raspail.JPG',
  },
  universite: {
    widths: [640, 1200],
    size: [1200, 900],
    alt: [
      'Main gate of Université Lyon 2, quai Claude Bernard',
      'Le portail de l’Université Lyon 2, quai Claude Bernard',
    ],
    author: 'Romainbehar',
    licence: 'CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Lyon_7e_-_Quai_Claude_Bernard_-_Universit%C3%A9_Lyon_2_-_Portail_principal_et_cour_d%27Honneur.jpg',
  },
} as const;
export type PhotoName = keyof typeof photos;
