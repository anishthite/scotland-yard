import { park, type MapDef } from '../map'

// Close-up on the West End: short hops, a crowded centre and five tube lines meeting at Green Park.
export const westEnd: MapDef = {
  id: 'westend',
  name: 'West End',
  blurb: 'Tight streets and short rides. Detectives are never far away, but neither is the next treasure.',
  banks: [
    [
      ['Paddington', 70, 170], ['Marylebone', 210, 105], ["Regent's Park", 360, 55], ['Great Portland Street', 480, 135],
      ['Warren Street', 615, 90], ['Euston', 750, 50], ['St Pancras', 910, 60], ['Russell Square', 830, 160],
      ['Goodge Street', 655, 195], ['Fitzrovia', 535, 220], ['Bond Street', 335, 245], ['Lancaster Gate', 110, 295],
      ['Marble Arch', 235, 335], ['Oxford Circus', 450, 300], ['Tottenham Court Road', 680, 290], ['British Museum', 790, 245],
      ['Holborn', 910, 265], ['Chancery Lane', 1040, 225], ['Farringdon', 1125, 120], ['Soho Square', 590, 360],
      ['Carnaby Street', 480, 395], ['Mayfair', 340, 405], ['Hyde Park Corner', 190, 480], ['Seven Dials', 725, 375],
      ['Covent Garden', 810, 430], ['Aldwych', 925, 410], ['Fleet Street', 1040, 355], ["St Paul's", 1150, 300],
      ['Temple', 1010, 480], ['Blackfriars', 1130, 460], ['Leicester Square', 640, 450], ['Piccadilly Circus', 515, 480],
      ['Green Park', 365, 525], ['Charing Cross', 715, 515], ['Trafalgar Square', 600, 540], ["St James's", 470, 590],
      ['Buckingham Palace', 340, 640], ['Whitehall', 575, 610], ['Westminster', 495, 700], ['Victoria', 300, 750],
      ['Pimlico', 400, 770], ['Belgravia', 200, 620], ['Knightsbridge', 70, 590], ['Sloane Square', 110, 740],
    ],
    [
      ['Lambeth', 650, 740], ['Waterloo', 770, 640], ['South Bank', 860, 590], ['Southwark', 985, 625],
      ['Bankside', 1060, 570], ['London Bridge', 1170, 610], ['Borough', 1110, 710], ['Elephant & Castle', 920, 735],
      ['Kennington', 780, 770], ['Vauxhall', 600, 790],
    ],
  ],
  river: [
    [470, 1100], [520, 860], [555, 760], [590, 690], [650, 610], [720, 565], [830, 540], [960, 528],
    [1100, 530], [1180, 520], [1260, 505], [1500, 490],
  ],
  bridges: [['Pimlico', 'Vauxhall'], ['Westminster', 'Lambeth'], ['Charing Cross', 'Waterloo'], ['Temple', 'South Bank'], ['Blackfriars', 'Bankside']],
  bus: [
    ['Paddington', 'Lancaster Gate', 'Hyde Park Corner', 'Belgravia', 'Sloane Square'],
    ['Marylebone', 'Great Portland Street', 'Fitzrovia', 'Soho Square', 'Seven Dials', 'Aldwych', 'Fleet Street', "St Paul's"],
    ["Regent's Park", 'Bond Street', 'Mayfair', 'Piccadilly Circus', 'Trafalgar Square', 'Whitehall', 'Westminster', 'Pimlico'],
    ['Euston', 'Russell Square', 'British Museum', 'Covent Garden', 'Temple', 'South Bank', 'Elephant & Castle'],
    ['Farringdon', 'Holborn', 'Aldwych', 'Blackfriars', 'Bankside', 'Borough'],
    ['Victoria', 'Buckingham Palace', "St James's", 'Carnaby Street', 'Soho Square', 'Goodge Street'],
    ['Vauxhall', 'Lambeth', 'Waterloo', 'South Bank', 'Southwark', 'Borough'],
    ['Marble Arch', 'Mayfair', 'Green Park', "St James's", 'Whitehall', 'Charing Cross', 'Covent Garden', 'Holborn', 'Russell Square'],
  ],
  tube: [
    ['Lancaster Gate', 'Marble Arch', 'Bond Street', 'Oxford Circus', 'Tottenham Court Road', 'Holborn', 'Chancery Lane', "St Paul's"],
    ['Euston', 'Warren Street', 'Goodge Street', 'Tottenham Court Road', 'Leicester Square', 'Charing Cross', 'Waterloo', 'Kennington'],
    ['Warren Street', 'Oxford Circus', 'Green Park', 'Victoria', 'Pimlico', 'Vauxhall'],
    ['Bond Street', 'Green Park', 'Westminster', 'Waterloo', 'Southwark', 'London Bridge'],
    ['Knightsbridge', 'Hyde Park Corner', 'Green Park', 'Piccadilly Circus', 'Leicester Square', 'Covent Garden', 'Holborn', 'Russell Square', 'St Pancras'],
  ],
  ferry: [['Vauxhall', 'Westminster', 'Charing Cross', 'Temple', 'Bankside', 'London Bridge']],
  parks: [park(330, 15, 230, 90), park(110, 400, 170, 120, 0.05), park(420, 620, 150, 70), park(285, 560, 80, 60), park(830, 205, 50, 40)],
  treasures: [
    ['British Museum', 'The Sphinx Ring', 4], ['Buckingham Palace', 'The Coronation Spoon', 5], ['Mayfair', 'The Pink Diamond', 4],
    ['Trafalgar Square', "The Admiral's Sword", 3], ['Covent Garden', 'The Opera Tiara', 3], ['Carnaby Street', 'The Velvet Jacket', 1],
    ['Bond Street', "The Jeweller's Case", 3], ['Westminster', 'The Great Seal', 4], ["Regent's Park", 'The Golden Lion', 2],
    ['Fleet Street', 'The Front Page', 1], ['South Bank', 'The Missing Sculpture', 2], ["St Paul's", 'The Choir Silver', 2],
    ['Soho Square', 'The Master Tape', 1], ['Lambeth', "The Archbishop's Bible", 3], ['Chancery Lane', 'The Silver Vault', 5],
  ],
  exits: [
    ['Paddington', 'Night train'], ['St Pancras', 'Channel train'], ['Victoria', 'Night coach'], ['Sloane Square', 'Getaway car'],
    ['Kennington', 'Getaway van'], ['London Bridge', 'Speedboat'], ['Farringdon', 'Motorbike'],
  ],
}
