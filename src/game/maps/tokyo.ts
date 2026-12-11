import { park, type MapDef } from '../map'

// Central Tokyo west of the Sumida, the old east side across it, and the bay islands at the river's mouth.
export const tokyo: MapDef = {
  id: 'tokyo',
  name: 'Tokyo',
  blurb: 'The busiest Metro in the world and a water bus down the Sumida. The squad can be anywhere fast.',
  metro: 'Metro',
  banks: [
    [
      ['Akabane', 520, 30], ['Nerima', 120, 110], ['Ikebukuro', 300, 120], ['Sugamo', 450, 100], ['Kichijoji', 40, 200],
      ['Ueno', 680, 170], ['Asakusa', 760, 120], ['Waseda', 380, 230], ['Tokyo Dome', 560, 250], ['Nakano', 70, 310],
      ['Shinjuku', 220, 320], ['Akihabara', 690, 290], ['Otemachi', 620, 380], ['Nihonbashi', 740, 380],
      ['Harajuku', 250, 440], ['Tokyo Station', 690, 450], ['Akasaka', 470, 470], ['Ginza', 650, 520],
      ['Shibuya', 230, 560], ['Roppongi', 420, 570], ['Shimbashi', 580, 600], ['Tsukiji', 715, 590],
      ['Ebisu', 300, 660], ['Meguro', 190, 740], ['Shinagawa', 520, 730], ['Haneda', 430, 775],
    ],
    [
      ['Kita-Senju', 930, 60], ['Kanamachi', 1100, 120], ['Skytree', 900, 220], ['Kameido', 1030, 270],
      ['Ryogoku', 880, 360], ['Kinshicho', 990, 370], ['Funabashi', 1170, 380], ['Kiyosumi', 890, 470],
      ['Kasai', 1130, 520], ['Monzen', 900, 570], ['Toyosu', 870, 680], ['Shin-Kiba', 1000, 680],
      ['Maihama', 1150, 690], ['Odaiba', 790, 780],
    ],
  ],
  water: [[
    [870, -100], [850, 0], [830, 150], [808, 300], [798, 420], [808, 520], [795, 620], [745, 720], [700, 830], [680, 950],
  ]],
  bridges: [
    ['Asakusa', 'Skytree'], ['Akihabara', 'Ryogoku'], ['Nihonbashi', 'Kiyosumi'], ['Tsukiji', 'Monzen'], ['Shinagawa', 'Odaiba'],
    ['Asakusa', 'Kita-Senju'],
  ],
  bus: [
    ['Nerima', 'Ikebukuro', 'Waseda', 'Tokyo Dome', 'Ueno', 'Asakusa'],
    ['Kichijoji', 'Nakano', 'Shinjuku', 'Harajuku', 'Shibuya', 'Meguro'],
    ['Ebisu', 'Roppongi', 'Akasaka', 'Otemachi', 'Akihabara'],
    ['Shibuya', 'Roppongi', 'Shimbashi', 'Tsukiji'],
    ['Meguro', 'Shinagawa', 'Shimbashi', 'Ginza', 'Tokyo Station', 'Nihonbashi', 'Akihabara'],
    ['Kita-Senju', 'Skytree', 'Kameido', 'Kasai'],
    ['Ryogoku', 'Kiyosumi', 'Monzen', 'Toyosu', 'Shin-Kiba'],
    ['Kanamachi', 'Kameido', 'Kinshicho', 'Funabashi'],
    ['Akabane', 'Sugamo', 'Ueno'],
  ],
  tube: [
    ['Ueno', 'Tokyo Station', 'Shinagawa', 'Shibuya', 'Shinjuku', 'Ikebukuro', 'Ueno'],
    ['Asakusa', 'Ueno', 'Nihonbashi', 'Ginza', 'Akasaka', 'Shibuya'],
    ['Ikebukuro', 'Tokyo Dome', 'Otemachi', 'Akasaka', 'Shinjuku', 'Nakano'],
    ['Nakano', 'Waseda', 'Otemachi', 'Nihonbashi', 'Monzen', 'Kasai', 'Funabashi'],
    ['Akihabara', 'Ryogoku', 'Kinshicho', 'Kameido'],
    ['Shimbashi', 'Odaiba', 'Toyosu', 'Shin-Kiba', 'Maihama'],
    ['Akihabara', 'Asakusa', 'Kita-Senju'],
    ['Shinagawa', 'Haneda'],
  ],
  ferry: [['Asakusa', 'Ryogoku', 'Kiyosumi', 'Tsukiji', 'Toyosu', 'Odaiba']],
  parks: [
    park(555, 435, 90, 70), park(640, 110, 70, 50), park(240, 390, 80, 50), park(1120, 610, 100, 50), park(930, 520, 40, 30),
  ],
  treasures: [
    ['Ginza', 'The Pearl Necklace', 4], ['Asakusa', 'The Thunder Gate Lantern', 3], ['Ueno', 'The Treasure Scroll', 4],
    ['Akihabara', 'The Prototype Console', 2], ['Shibuya', 'The Loyal Dog Statue', 2], ['Harajuku', 'The Designer Collection', 1],
    ['Roppongi', 'The Tower Canvas', 3], ['Tsukiji', 'The Golden Tuna', 2], ['Skytree', 'The Broadcast Key', 3],
    ['Ryogoku', 'The Champion Belt', 3], ['Otemachi', 'The Banknote Plates', 5], ['Odaiba', 'The Giant Robot Head', 2],
    ['Akasaka', "The Diplomat's Case", 4], ['Tokyo Dome', 'The Home Run Ball', 1], ['Kiyosumi', 'The Tea Garden Bowl', 1],
    ['Shinjuku', 'The Skyscraper Blueprints', 2],
  ],
  exits: [
    ['Haneda', 'Jet'], ['Kichijoji', 'Getaway car'], ['Akabane', 'Night train'], ['Maihama', 'Speedboat'],
    ['Funabashi', 'Motorbike'], ['Kanamachi', 'Night coach'], ['Nerima', 'Scooter'],
  ],
}
