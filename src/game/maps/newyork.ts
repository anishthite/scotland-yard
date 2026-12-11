import { park, type MapDef } from '../map'

// Manhattan in the middle, New Jersey across the Hudson, and the Bronx, Queens and Brooklyn across the East River.
export const newYork: MapDef = {
  id: 'newyork',
  name: 'New York',
  blurb: 'Manhattan is an island. Every way off it is a bridge, a tunnel or the Subway, and the squad knows it.',
  metro: 'Subway',
  banks: [
    [
      ['Inwood', 405, 70], ['Washington Heights', 380, 125], ['Harlem', 500, 215], ['Columbia', 395, 230],
      ['East Harlem', 565, 290], ['Upper West Side', 400, 335], ['Central Park', 485, 335], ['Upper East Side', 585, 380],
      ["Hell's Kitchen", 400, 450], ['Times Square', 480, 445], ['Grand Central', 555, 470], ['United Nations', 610, 520],
      ['Chelsea', 400, 545], ['Union Square', 490, 560], ['West Village', 405, 625], ['East Village', 570, 615],
      ['SoHo', 470, 640], ['Tribeca', 410, 700], ['Chinatown', 520, 690], ['Wall Street', 480, 745],
    ],
    [
      ['Yankee Stadium', 640, 110], ['Fordham', 720, 40], ['Pelham', 900, 50], ['Mott Haven', 700, 190],
      ['Hunts Point', 830, 165], ['Astoria', 760, 290], ['LaGuardia', 900, 270], ['Flushing', 1090, 230],
      ['Long Island City', 735, 410], ['Sunnyside', 850, 395], ['Jackson Heights', 975, 360], ['Forest Hills', 1080, 450],
      ['Greenpoint', 745, 505], ['Williamsburg', 720, 595], ['Bushwick', 860, 560], ['Jamaica', 1120, 570],
      ['DUMBO', 680, 705], ['Brooklyn Heights', 660, 780], ['Park Slope', 790, 700], ['Crown Heights', 920, 655],
      ['East New York', 1020, 640], ['Coney Island', 880, 770], ['JFK', 1140, 730],
    ],
    [
      ['Paterson', 70, 60], ['Hackensack', 160, 150], ['Fort Lee', 260, 90], ['Secaucus', 150, 320],
      ['Weehawken', 260, 400], ['Newark', 60, 470], ['Hoboken', 270, 530], ['Newark Airport', 90, 640],
      ['Jersey City', 230, 650], ['Liberty Island', 310, 775], ['Bayonne', 165, 745],
    ],
  ],
  water: [[
    [300, -100], [318, 0], [330, 150], [338, 300], [343, 450], [350, 600], [362, 700], [420, 790], [520, 805],
    [585, 760], [625, 680], [655, 580], [670, 470], [662, 360], [640, 270], [600, 180], [550, 110], [495, 40], [470, -100],
  ]],
  bridges: [
    ['Fort Lee', 'Washington Heights'], ['Weehawken', "Hell's Kitchen"], ['Hoboken', 'West Village'], ['Jersey City', 'Tribeca'],
    ['Inwood', 'Fordham'], ['Washington Heights', 'Yankee Stadium'], ['Harlem', 'Mott Haven'], ['East Harlem', 'Astoria'], ['Upper East Side', 'Long Island City'], ['East Village', 'Williamsburg'],
    ['Chinatown', 'DUMBO'], ['Wall Street', 'Brooklyn Heights'],
  ],
  bus: [
    ['Inwood', 'Washington Heights', 'Columbia', 'Upper West Side', "Hell's Kitchen", 'Chelsea', 'West Village'],
    ['East Harlem', 'Upper East Side', 'Grand Central', 'Union Square', 'East Village', 'Chinatown'],
    ['Upper West Side', 'Central Park', 'Upper East Side'],
    ['Columbia', 'Harlem', 'Astoria', 'LaGuardia'],
    ['Fordham', 'Pelham', 'Hunts Point', 'Mott Haven', 'Yankee Stadium'],
    ['LaGuardia', 'Flushing', 'Forest Hills', 'Jamaica', 'JFK'],
    ['Greenpoint', 'Williamsburg', 'DUMBO', 'Park Slope', 'Coney Island'],
    ['Astoria', 'Sunnyside', 'Bushwick', 'Crown Heights', 'East New York'],
    ['Paterson', 'Hackensack', 'Fort Lee', 'Weehawken', 'Hoboken', 'Jersey City', 'Bayonne'],
    ['Paterson', 'Secaucus', 'Newark', 'Newark Airport', 'Bayonne'],
  ],
  tube: [
    ['Inwood', 'Columbia', 'Times Square', 'West Village', 'Wall Street'],
    ['Fordham', 'Yankee Stadium', 'East Harlem', 'Grand Central', 'Union Square', 'Wall Street', 'Brooklyn Heights', 'Crown Heights'],
    ['Times Square', 'Grand Central', 'Long Island City', 'Jackson Heights', 'Flushing'],
    ['Chelsea', 'Union Square', 'Williamsburg', 'Bushwick', 'East New York'],
    ['Washington Heights', 'Harlem', 'Times Square', 'SoHo', 'DUMBO', 'East New York', 'JFK'],
    ['Jamaica', 'Forest Hills', 'Sunnyside', 'United Nations', "Hell's Kitchen"],
    ['Long Island City', 'Greenpoint', 'Bushwick', 'Park Slope'],
    ['Newark', 'Jersey City', 'Tribeca'],
    ['Newark Airport', 'Secaucus', "Hell's Kitchen"],
  ],
  ferry: [['Weehawken', 'Hoboken', 'Tribeca', 'Liberty Island', 'Wall Street', 'DUMBO', 'Williamsburg', 'Long Island City', 'Astoria']],
  parks: [
    'M440 270L540 270L540 395L440 395Z',
    park(830, 760, 90, 60), park(1040, 300, 110, 70), park(760, 40, 120, 50), park(300, 720, 50, 40),
  ],
  treasures: [
    ['Wall Street', 'The Gold Vault', 5], ['Liberty Island', 'The Copper Torch', 5], ['Times Square', 'The New Year Ball', 3],
    ['Upper East Side', 'The Temple Mask', 4], ['Grand Central', 'The Opal Clock', 3], ['United Nations', 'The Peace Charter', 4],
    ['Upper West Side', 'The Dinosaur Skull', 3], ['SoHo', 'The Gallery Canvas', 2], ['Chinatown', 'The Jade Dragon', 2],
    ['Yankee Stadium', 'The World Series Trophy', 3], ['Harlem', 'The Golden Trumpet', 2], ['Williamsburg', 'The Vinyl Master', 1],
    ['Flushing', 'The Steel Globe', 1], ['Coney Island', 'The Carousel Horse', 1], ['DUMBO', 'The Bridge Blueprints', 2],
    ['Columbia', 'The Rare Manuscript', 2], ['Hoboken', 'The Crooner\'s Microphone', 1],
  ],
  exits: [
    ['JFK', 'Jet'], ['Newark Airport', 'Light aircraft'], ['LaGuardia', 'Helicopter'], ['Pelham', 'Getaway car'],
    ['Paterson', 'Motorbike'], ['Bayonne', 'Speedboat'], ['Jamaica', 'Night train'], ['Inwood', 'Night coach'],
  ],
}
