import { park, type MapDef } from '../map'

// The Spree runs east to west through the middle, past Museum Island and the Reichstag.
export const berlin: MapDef = {
  id: 'berlin',
  name: 'Berlin',
  blurb: 'A wide, spread-out city with long U-Bahn lines. Plenty of room to run and plenty of ground to cover.',
  metro: 'U-Bahn',
  banks: [
    [
      ['Reinickendorf', 300, 75], ['Pankow', 700, 40], ['Spandau', 60, 120], ['Wedding', 480, 120],
      ['Weißensee', 920, 120], ['Gesundbrunnen', 600, 140], ['Prenzlauer Berg', 780, 180], ['Marzahn', 1140, 160],
      ['Moabit', 360, 210], ['Siemensstadt', 170, 215], ['Mitte', 620, 250], ['Hauptbahnhof', 480, 260],
      ['Lichtenberg', 1030, 280], ['Alexanderplatz', 740, 300], ['Museum Island', 650, 330], ['Friedrichshain', 880, 370],
    ],
    [
      ['Charlottenburg', 230, 380], ['Tiergarten', 420, 400], ['Brandenburg Gate', 530, 410], ['Gendarmenmarkt', 650, 440],
      ['Ku\'damm', 300, 480], ['Potsdamer Platz', 550, 490], ['Checkpoint Charlie', 660, 520], ['Grunewald', 90, 520],
      ['Kreuzberg', 770, 570], ['Schöneberg', 420, 590], ['Treptow', 950, 600], ['Dahlem', 180, 640], ['Tempelhof', 620, 650],
      ['Neukölln', 800, 680], ['Köpenick', 1150, 680], ['Steglitz', 300, 710], ['Wannsee', 40, 740], ['BER', 1000, 770],
    ],
  ],
  water: [[
    [1400, 540], [1200, 520], [1050, 500], [960, 470], [880, 440], [790, 390], [710, 375], [640, 380], [560, 355],
    [500, 330], [440, 310], [380, 300], [300, 315], [220, 300], [120, 280], [-200, 220],
  ]],
  bridges: [
    ['Siemensstadt', 'Charlottenburg'], ['Moabit', 'Tiergarten'], ['Hauptbahnhof', 'Brandenburg Gate'],
    ['Museum Island', 'Gendarmenmarkt'], ['Alexanderplatz', 'Checkpoint Charlie'], ['Friedrichshain', 'Kreuzberg'],
    ['Lichtenberg', 'Treptow'],
  ],
  bus: [
    ['Grunewald', 'Dahlem', 'Steglitz', 'Tempelhof', 'Neukölln'],
    ['Charlottenburg', "Ku'damm", 'Tiergarten', 'Brandenburg Gate', 'Gendarmenmarkt', 'Museum Island', 'Alexanderplatz', 'Prenzlauer Berg'],
    ['Moabit', 'Hauptbahnhof', 'Mitte', 'Prenzlauer Berg', 'Weißensee'],
    ['Wannsee', 'Grunewald', 'Charlottenburg', 'Spandau'],
    ['Potsdamer Platz', 'Checkpoint Charlie', 'Kreuzberg', 'Treptow', 'Köpenick'],
    ['Lichtenberg', 'Weißensee', 'Pankow', 'Gesundbrunnen', 'Wedding', 'Reinickendorf'],
    ['Schöneberg', 'Potsdamer Platz', 'Brandenburg Gate'],
    ['Treptow', 'BER'],
  ],
  tube: [
    ['Pankow', 'Alexanderplatz', 'Potsdamer Platz', "Ku'damm", 'Charlottenburg'],
    ["Ku'damm", 'Schöneberg', 'Kreuzberg', 'Friedrichshain'],
    ['Reinickendorf', 'Wedding', 'Mitte', 'Checkpoint Charlie', 'Tempelhof'],
    ['Spandau', 'Siemensstadt', 'Charlottenburg', 'Schöneberg', 'Neukölln'],
    ['Gesundbrunnen', 'Alexanderplatz', 'Kreuzberg', 'Neukölln', 'BER'],
    ['Hauptbahnhof', 'Museum Island', 'Alexanderplatz', 'Friedrichshain', 'Lichtenberg', 'Marzahn'],
    ['Dahlem', 'Steglitz', 'Schöneberg'],
  ],
  ferry: [['Siemensstadt', 'Moabit', 'Hauptbahnhof', 'Museum Island', 'Friedrichshain', 'Treptow', 'Köpenick']],
  parks: [
    park(440, 440, 130, 50), park(130, 600, 120, 120), park(620, 720, 90, 50), park(940, 660, 80, 50), park(700, 100, 60, 40),
  ],
  treasures: [
    ['Museum Island', 'The Painted Queen', 5], ['Brandenburg Gate', 'The Quadriga Crown', 4], ['Checkpoint Charlie', "The Spy's Microfilm", 3],
    ['Alexanderplatz', 'The World Clock Key', 2], ['Potsdamer Platz', 'The Golden Bear', 3], ['Gendarmenmarkt', 'The Concert Violin', 2],
    ['Tiergarten', 'The Victory Angel', 2], ['Kreuzberg', 'The Techno Master', 1], ['Friedrichshain', 'The Wall Fragment', 2],
    ['Charlottenburg', 'The Amber Panel', 4], ["Ku'damm", 'The Diamond Watch', 3], ['Prenzlauer Berg', 'The Antique Typewriter', 1],
    ['Tempelhof', 'The Airlift Logbook', 2], ['Mitte', 'The Gold Reserve', 5], ['Dahlem', 'The Golden Hat', 3],
  ],
  exits: [
    ['BER', 'Jet'], ['Spandau', 'Night train'], ['Wannsee', 'Speedboat'], ['Köpenick', 'Motorbike'],
    ['Marzahn', 'Getaway car'], ['Reinickendorf', 'Light aircraft'], ['Pankow', 'Night coach'],
  ],
}
