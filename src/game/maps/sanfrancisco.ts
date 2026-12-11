import { park, type MapDef } from '../map'

// The city on its peninsula, Marin over the Golden Gate and the East Bay across the water.
export const sanFrancisco: MapDef = {
  id: 'sanfrancisco',
  name: 'San Francisco',
  blurb: 'Hills, cable cars and a whole bay between the city and Oakland. Only two bridges and BART cross it.',
  metro: 'BART',
  banks: [
    [
      ['Presidio', 150, 320], ['Marina', 290, 310], ["Fisherman's Wharf", 420, 305], ['North Beach', 500, 360],
      ['Outer Richmond', 60, 410], ['Pacific Heights', 240, 395], ['Nob Hill', 360, 400], ['Chinatown', 440, 410],
      ['Ferry Building', 560, 440], ['Union Square', 470, 468], ['Haight-Ashbury', 230, 500], ['Civic Center', 380, 510],
      ['SoMa', 520, 540], ['Ocean Beach', 40, 560], ['Oracle Park', 590, 600], ['Castro', 300, 600], ['Mission', 430, 620],
      ['Twin Peaks', 180, 630], ['Dogpatch', 560, 680], ['Sunset', 60, 690], ['Bernal Heights', 420, 720],
      ['Excelsior', 290, 745], ['Daly City', 125, 750], ['Hunters Point', 590, 775],
    ],
    [
      ['Richmond', 770, 60], ['Concord', 1150, 90], ['Tilden', 950, 150], ['Berkeley', 800, 200], ['Orinda', 1030, 250],
      ['Walnut Creek', 1140, 280], ['Emeryville', 770, 330], ['Piedmont', 980, 380], ['Oakland', 860, 430],
      ['Lake Merritt', 920, 520], ['Alameda', 790, 580], ['Fruitvale', 960, 610], ['San Leandro', 1020, 700],
      ['Oakland Airport', 870, 740], ['Hayward', 1110, 770],
    ],
    [
      ['Stinson Beach', 40, 120], ['Muir Woods', 150, 80], ['San Rafael', 450, 70], ['Mill Valley', 320, 110],
      ['Marin Headlands', 190, 180], ['Sausalito', 390, 190], ['Tiburon', 520, 150],
    ],
  ],
  water: [
    [[640, -100], [628, 50], [615, 180], [612, 260], [630, 380], [650, 480], [665, 580], [690, 700], [730, 820], [760, 950]],
    [[-200, 250], [0, 258], [150, 255], [300, 248], [450, 245], [560, 250], [612, 260]],
  ],
  bridges: [['Presidio', 'Marin Headlands'], ['SoMa', 'Emeryville'], ['Hunters Point', 'San Leandro']],
  bus: [
    ["Fisherman's Wharf", 'North Beach', 'Chinatown', 'Union Square'],
    ["Fisherman's Wharf", 'Nob Hill', 'Civic Center'],
    ['Outer Richmond', 'Pacific Heights', 'Nob Hill', 'Chinatown', 'Ferry Building'],
    ['Presidio', 'Marina', "Fisherman's Wharf"],
    ['Sunset', 'Twin Peaks', 'Castro', 'Mission', 'Dogpatch'],
    ['Excelsior', 'Bernal Heights', 'Mission', 'SoMa', 'Ferry Building'],
    ['Civic Center', 'Marina', 'Sausalito', 'Mill Valley', 'San Rafael'],
    ['Stinson Beach', 'Muir Woods', 'Mill Valley', 'Tiburon'],
    ['Stinson Beach', 'Marin Headlands', 'Sausalito'],
    ['Richmond', 'Berkeley', 'Emeryville', 'Oakland', 'Alameda'],
    ['Tilden', 'Piedmont', 'Fruitvale', 'San Leandro'],
    ['Lake Merritt', 'Alameda', 'Oakland Airport', 'Hayward'],
  ],
  tube: [
    ['Daly City', 'Mission', 'Civic Center', 'Union Square', 'Ferry Building', 'Oakland', 'Berkeley', 'Richmond'],
    ['Oakland', 'Lake Merritt', 'Fruitvale', 'San Leandro', 'Hayward'],
    ['Oakland', 'Orinda', 'Walnut Creek', 'Concord'],
    ['Fruitvale', 'Oakland Airport'],
    ['Ocean Beach', 'Haight-Ashbury', 'Civic Center', 'SoMa', 'Oracle Park'],
    ['Oracle Park', 'Dogpatch', 'Hunters Point'],
  ],
  ferry: [['Tiburon', 'Sausalito', "Fisherman's Wharf", 'Ferry Building', 'Alameda', 'Oakland Airport']],
  parks: [
    'M60 460L340 460L340 485L60 485Z',
    park(120, 330, 120, 60), park(190, 580, 60, 50), park(950, 90, 110, 70), park(160, 110, 110, 70),
  ],
  treasures: [
    ['Ferry Building', 'The Harbor Bell', 2], ["Fisherman's Wharf", 'The Sea Lion Statue', 1], ['Chinatown', 'The Dragon Gate Key', 3],
    ['Nob Hill', 'The Cable Car Bell', 2], ['Union Square', 'The Diamond Necklace', 4], ['SoMa', 'The Source Code', 5],
    ['Civic Center', 'The City Charter', 3], ['Presidio', "The General's Saber", 2], ['Mission', 'The Mural Sketches', 1],
    ['Castro', 'The Rainbow Banner', 1], ['Haight-Ashbury', 'The Lost Guitar', 2], ['Oracle Park', 'The Championship Rings', 3],
    ['Berkeley', 'The Atomic Notebook', 4], ['Oakland', 'The Gold Rush Nugget', 5], ['Sausalito', 'The Houseboat Strongbox', 1],
    ['Muir Woods', 'The Redwood Burl', 1],
  ],
  exits: [
    ['Daly City', 'Getaway car'], ['Oakland Airport', 'Light aircraft'], ['Ocean Beach', 'Speedboat'], ['San Rafael', 'Motorbike'],
    ['Concord', 'Night train'], ['Hayward', 'Night coach'], ['Stinson Beach', 'Seaplane'],
  ],
}
