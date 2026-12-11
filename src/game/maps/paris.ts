import { park, type MapDef } from '../map'

// The Right Bank and the Left Bank, with the Seine bending south as it leaves the city.
export const paris: MapDef = {
  id: 'paris',
  name: 'Paris',
  blurb: 'Close stations, dense Métro lines and the Seine down the middle. Easy to slip away, easy to get boxed in.',
  metro: 'Métro',
  banks: [
    [
      ['Saint-Denis', 720, 40], ['La Villette', 890, 100], ['Clichy', 300, 110], ['Montmartre', 560, 120],
      ['Gare du Nord', 680, 190], ['Belleville', 860, 220], ['Pigalle', 520, 210], ['Batignolles', 390, 200],
      ['Neuilly', 170, 240], ['Montreuil', 1120, 250], ['République', 770, 280], ['Père Lachaise', 960, 290],
      ['Opéra', 520, 290], ['La Défense', 50, 320], ['Arc de Triomphe', 300, 320], ['Les Halles', 680, 330],
      ['Louvre', 600, 365], ['Le Marais', 780, 360], ['Champs-Élysées', 410, 375], ['Bastille', 880, 390],
      ['Nation', 1030, 400], ['Concorde', 490, 410], ['Vincennes', 1150, 440], ['Trocadéro', 300, 460], ['Passy', 180, 470],
    ],
    [
      ['Notre-Dame', 710, 470], ['Saint-Germain', 600, 500], ['Invalides', 510, 530], ['Latin Quarter', 720, 545],
      ['Eiffel Tower', 395, 585], ['Jardin des Plantes', 830, 540], ['Bercy', 980, 590], ['Luxembourg', 650, 610],
      ['Montparnasse', 550, 650], ['Grenelle', 330, 665], ['Charenton', 1150, 650], ['Place d\'Italie', 820, 670],
      ['Vaugirard', 440, 710], ['Boulogne', 170, 700], ['Denfert', 650, 720], ['Ivry', 990, 720], ['Issy', 300, 760],
      ['Orly', 730, 785],
    ],
  ],
  water: [[
    [1400, 560], [1150, 540], [980, 505], [870, 455], [750, 418], [630, 425], [530, 455], [450, 505], [370, 560],
    [300, 615], [220, 640], [120, 610], [40, 530], [-200, 440],
  ]],
  bridges: [
    ['Passy', 'Grenelle'], ['Trocadéro', 'Eiffel Tower'], ['Concorde', 'Invalides'], ['Louvre', 'Saint-Germain'],
    ['Les Halles', 'Notre-Dame'], ['Bastille', 'Jardin des Plantes'], ['Nation', 'Bercy'], ['Vincennes', 'Charenton'],
  ],
  bus: [
    ['Neuilly', 'Arc de Triomphe', 'Opéra', 'République', 'Belleville'],
    ['Passy', 'Trocadéro', 'Champs-Élysées', 'Opéra', 'Pigalle', 'Montmartre'],
    ['Clichy', 'Batignolles', 'Montmartre', 'Gare du Nord', 'La Villette'],
    ['Les Halles', 'Le Marais', 'Bastille', 'Père Lachaise', 'Montreuil'],
    ['Boulogne', 'Issy', 'Vaugirard', 'Montparnasse', 'Luxembourg', 'Latin Quarter', 'Jardin des Plantes', 'Bercy', 'Charenton'],
    ['Eiffel Tower', 'Invalides', 'Saint-Germain', 'Latin Quarter', "Place d'Italie", 'Ivry'],
  ],
  tube: [
    ['La Défense', 'Arc de Triomphe', 'Concorde', 'Louvre', 'Bastille', 'Nation', 'Vincennes'],
    ['La Villette', 'République', 'Le Marais', 'Notre-Dame', 'Saint-Germain', 'Montparnasse'],
    ['Saint-Denis', 'Batignolles', 'Champs-Élysées', 'Invalides', 'Montparnasse', 'Vaugirard'],
    ['Trocadéro', 'Grenelle', 'Montparnasse', "Place d'Italie", 'Bercy', 'Nation'],
    ['Arc de Triomphe', 'Batignolles', 'Pigalle', 'Belleville', 'Père Lachaise', 'Nation'],
    ['Saint-Denis', 'Gare du Nord', 'Les Halles', 'Luxembourg', 'Denfert', 'Orly'],
  ],
  ferry: [['Passy', 'Eiffel Tower', 'Concorde', 'Louvre', 'Notre-Dame', 'Jardin des Plantes', 'Bercy']],
  parks: [
    park(90, 420, 110, 110), park(1110, 520, 130, 70), park(650, 575, 50, 35), park(540, 360, 70, 25), park(920, 160, 60, 40),
    park(410, 610, 40, 70),
  ],
  treasures: [
    ['Louvre', 'The Lady in the Frame', 5], ['Notre-Dame', 'The Cathedral Reliquary', 4], ['Eiffel Tower', 'The Iron Key', 3],
    ['Opéra', "The Phantom's Mask", 3], ['Concorde', 'The Obelisk Cap', 4], ['Champs-Élysées', 'The Perfume Formula', 2],
    ['Montmartre', "The Painter's Easel", 2], ['Arc de Triomphe', 'The Eternal Flame', 2], ['Invalides', "The Emperor's Sword", 4],
    ['Latin Quarter', "The Alchemist's Book", 2], ['Le Marais', 'The Hidden Cubist', 3], ['Père Lachaise', "The Poet's Ring", 1],
    ['Bercy', 'The Wine Cellar Deed', 1], ['Luxembourg', 'The Senate Seal', 2], ['La Défense', 'The Bond Ledger', 3],
    ['Pigalle', 'The Cabaret Fan', 1],
  ],
  exits: [
    ['Orly', 'Jet'], ['Saint-Denis', 'Night train'], ['Neuilly', 'Helicopter'], ['Vincennes', 'Motorbike'],
    ['Boulogne', 'Getaway car'], ['Ivry', 'Night coach'], ['Montreuil', 'Delivery van'], ['Clichy', 'Scooter'],
  ],
}
