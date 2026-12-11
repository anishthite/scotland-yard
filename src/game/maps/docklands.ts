import { park, type MapDef } from '../map'

// The river at its most tangled: the Isle of Dogs, the Greenwich peninsula and only a few tunnels across.
export const docklands: MapDef = {
  id: 'docklands',
  name: 'Docklands',
  blurb: 'The river loops three times and there are only four ways across. The ferry is worth its weight in gold.',
  banks: [
    [
      ['Stepney', 120, 110], ['Mile End', 270, 60], ['Bow', 430, 55], ['Bromley-by-Bow', 580, 80], ['West Ham', 740, 60],
      ['Canning Town', 900, 110], ['Beckton', 1150, 90], ['Shadwell', 80, 215], ['Wapping', 190, 250], ['Limehouse', 330, 215],
      ['Westferry', 470, 190], ['Poplar', 610, 180], ['Blackwall', 820, 210], ['Leamouth', 960, 190], ['Royal Victoria', 1080, 200],
      ['Custom House', 1175, 300], ['Silvertown', 1170, 420], ['West India Quay', 650, 300], ['Canary Wharf', 760, 330],
      ['Millwall', 660, 440], ['Crossharbour', 780, 450], ['Mudchute', 690, 540], ['Island Gardens', 780, 560],
    ],
    [
      ['Bermondsey', 60, 420], ['Rotherhithe', 220, 400], ['Canada Water', 170, 530], ['Surrey Quays', 360, 410],
      ['Greenland Dock', 480, 390], ['Deptford', 470, 560], ['New Cross', 330, 640], ['Brockley', 190, 720],
      ['Lewisham', 470, 740], ['Cutty Sark', 650, 700], ['Greenwich', 790, 710], ['Blackheath', 660, 780],
      ['Maze Hill', 920, 660], ['North Greenwich', 980, 330], ['Greenwich Peninsula', 990, 460], ['Charlton', 1070, 600],
      ['Woolwich', 1180, 620],
    ],
  ],
  river: [
    [-300, 300], [80, 300], [220, 330], [330, 310], [420, 270], [500, 265], [560, 300], [585, 390], [595, 500],
    [630, 590], [710, 630], [800, 625], [860, 565], [875, 460], [870, 370], [890, 290], [940, 245], [1020, 250],
    [1075, 305], [1095, 400], [1125, 480], [1200, 510], [1300, 505], [1600, 500],
  ],
  bridges: [['Wapping', 'Rotherhithe'], ['Island Gardens', 'Cutty Sark'], ['Blackwall', 'North Greenwich'], ['Silvertown', 'Woolwich']],
  bus: [
    ['Mile End', 'Stepney', 'Limehouse', 'Westferry', 'West India Quay', 'Millwall', 'Mudchute', 'Island Gardens'],
    ['Mile End', 'Bow', 'Bromley-by-Bow', 'Blackwall', 'North Greenwich', 'Greenwich Peninsula', 'Charlton', 'Woolwich'],
    ['Bermondsey', 'Rotherhithe', 'Surrey Quays', 'Greenland Dock', 'Deptford', 'Cutty Sark', 'Greenwich', 'Maze Hill', 'Charlton'],
    ['Bermondsey', 'Canada Water', 'Brockley', 'Lewisham', 'Blackheath', 'Maze Hill'],
    ['Beckton', 'Royal Victoria', 'Silvertown'],
  ],
  tube: [
    ['Bermondsey', 'Canada Water', 'Canary Wharf', 'North Greenwich', 'Canning Town', 'West Ham'],
    ['Bow', 'Poplar', 'West India Quay', 'Crossharbour', 'Island Gardens', 'Cutty Sark', 'Greenwich', 'Lewisham'],
    ['Shadwell', 'Limehouse', 'Westferry', 'Poplar', 'Blackwall', 'Canning Town', 'Royal Victoria', 'Custom House', 'Beckton'],
    ['Shadwell', 'Wapping', 'Rotherhithe', 'Canada Water', 'Surrey Quays', 'New Cross'],
    ['Stepney', 'Canary Wharf', 'Custom House', 'Woolwich'],
  ],
  ferry: [['Wapping', 'Greenland Dock', 'Millwall', 'Cutty Sark', 'North Greenwich', 'Silvertown', 'Woolwich']],
  parks: [park(370, 520, 90, 60), park(840, 770, 170, 70), park(720, 480, 50, 40), park(80, 50, 110, 60), park(1020, 720, 90, 60)],
  treasures: [
    ['Canary Wharf', 'The Bearer Bonds', 5], ['Cutty Sark', "The Tea Clipper's Bell", 3], ['Greenwich', "The Navigator's Clock", 4],
    ['North Greenwich', 'The Arena Takings', 3], ['Millwall', "The Dockers' Silver", 2], ['West India Quay', 'The Spice Ledger', 2],
    ['Royal Victoria', 'The Rum Cask', 1], ['Limehouse', 'The Jade Dragon', 4], ['Deptford', "The Admiral's Telescope", 2],
    ['Rotherhithe', 'The Mayflower Charter', 3], ['Crossharbour', 'The Trading Drive', 4], ['Silvertown', 'The Golden Syrup Tin', 1],
    ['Blackheath', 'The Kite Trophy', 1], ['Poplar', 'The Market Strongbox', 2],
  ],
  exits: [
    ['Beckton', 'Light aircraft'], ['Stepney', 'Getaway car'], ['Bermondsey', 'Motorbike'], ['Lewisham', 'Night coach'],
    ['Woolwich', 'Speedboat'], ['Bow', 'Night train'], ['Brockley', 'Hot-air balloon'], ['Charlton', 'Lorry'],
  ],
  cabReach: 200,
}
