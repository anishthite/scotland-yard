import { park, type MapDef } from '../map'

// West London, where the river wanders between parks and palaces. Few lines, long cab rides.
export const richmond: MapDef = {
  id: 'richmond',
  name: 'Richmond & the West',
  blurb: 'A winding river, big parks and few fast lines. Easy to hide, slow to get anywhere.',
  banks: [
    [
      ['Hounslow', 60, 230], ['Osterley', 120, 100], ['Isleworth', 220, 330], ['Whitton', 60, 450], ['Twickenham', 190, 500],
      ['Strawberry Hill', 110, 620], ['Teddington', 60, 760], ['Brentford', 330, 95], ['Syon Park', 230, 225], ['Ealing', 470, 45],
      ['Gunnersbury', 560, 135], ['Acton', 700, 55], ['Turnham Green', 720, 160], ['Chiswick', 680, 280],
      ['Ravenscourt Park', 830, 110], ["Shepherd's Bush", 900, 40], ['Hammersmith', 970, 140], ['West Kensington', 1090, 60],
      ['Fulham', 1140, 300], ['Parsons Green', 1160, 175],
    ],
    [
      ['Kingston', 330, 750], ['Ham', 380, 610], ['Petersham', 440, 495], ['Richmond', 430, 360], ['Kew Gardens', 420, 250],
      ['North Sheen', 530, 335], ['Mortlake', 660, 440], ['East Sheen', 560, 470], ['Barnes', 890, 290],
      ['Barnes Common', 850, 430], ['Roehampton', 780, 560], ['Putney', 1050, 520], ['Wandsworth', 1180, 570],
      ['Southfields', 1050, 680], ['Wimbledon', 900, 745], ['Robin Hood Gate', 690, 705], ['Coombe', 520, 740],
    ],
  ],
  river: [
    [100, 1100], [150, 900], [200, 720], [260, 600], [330, 520], [360, 430], [330, 340], [300, 260], [380, 175],
    [500, 175], [560, 240], [620, 330], [700, 380], [780, 330], [800, 235], [880, 180], [980, 205], [1030, 300],
    [1080, 410], [1150, 445], [1300, 455], [1600, 440],
  ],
  bridges: [
    ['Teddington', 'Kingston'], ['Twickenham', 'Petersham'], ['Isleworth', 'Richmond'], ['Brentford', 'Kew Gardens'],
    ['Chiswick', 'Mortlake'], ['Hammersmith', 'Barnes'], ['Fulham', 'Putney'],
  ],
  bus: [
    ['Hounslow', 'Isleworth', 'Syon Park', 'Brentford', 'Gunnersbury', 'Chiswick'],
    ['Kingston', 'Ham', 'Petersham', 'Richmond', 'East Sheen', 'Roehampton', 'Putney'],
    ['Teddington', 'Twickenham', 'Whitton', 'Hounslow'],
    ['Ealing', 'Brentford', 'Kew Gardens', 'North Sheen', 'East Sheen', 'Robin Hood Gate', 'Coombe', 'Kingston'],
    ["Shepherd's Bush", 'Ravenscourt Park', 'Chiswick', 'Mortlake', 'Barnes Common', 'Roehampton', 'Wimbledon'],
    ['Hammersmith', 'Fulham', 'Putney', 'Wandsworth'],
  ],
  tube: [
    ['Richmond', 'Kew Gardens', 'Gunnersbury', 'Turnham Green', 'Ravenscourt Park', 'Hammersmith', 'West Kensington'],
    ['Wimbledon', 'Southfields', 'Putney', 'Parsons Green', 'West Kensington'],
    ['Hounslow', 'Osterley', 'Ealing', 'Acton', 'Turnham Green', 'Hammersmith'],
    ['Teddington', 'Strawberry Hill', 'Twickenham', 'Richmond', 'North Sheen', 'Mortlake', 'Barnes', 'Putney', 'Wandsworth'],
  ],
  ferry: [['Kingston', 'Twickenham', 'Richmond', 'Kew Gardens', 'Mortlake', 'Hammersmith', 'Putney']],
  parks: [
    park(620, 630, 250, 170), park(480, 220, 110, 70), park(160, 160, 80, 60), park(830, 650, 110, 90),
    park(920, 240, 60, 40), park(140, 700, 90, 70),
  ],
  treasures: [
    ['Kew Gardens', 'The Ghost Orchid', 4], ['Syon Park', "The Duke's Lion", 3], ['Richmond', 'The Palace Tapestry', 3],
    ['Ham', 'The Lacquer Cabinet', 4], ['Twickenham', 'The Rugby Cup', 2], ['Strawberry Hill', 'The Gothic Lantern', 2],
    ['Chiswick', 'The Brewery Recipe', 1], ['Hammersmith', 'The Theatre Takings', 1], ['Barnes', 'The Wetland Egg', 2],
    ['Osterley', 'The Chandelier', 3], ['Mortlake', 'The Boat Race Cup', 2], ['Wimbledon', 'The Championship Plate', 5],
    ['Putney', 'The Silver Oar', 1], ['Kingston', 'The Coronation Stone', 5],
  ],
  exits: [
    ['Hounslow', 'Light aircraft'], ['Ealing', 'Night train'], ["Shepherd's Bush", 'Motorbike'], ['West Kensington', 'Night bus'],
    ['Wandsworth', 'Getaway car'], ['Teddington', 'Speedboat'], ['Coombe', 'Hot-air balloon'], ['Southfields', 'Night coach'],
  ],
}
