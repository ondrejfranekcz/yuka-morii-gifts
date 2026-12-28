// TCGdex print ID, name, expansion, Cardmarket product ID, price guide in EUR.
// Median of avg, trend and avg30 on 2026-12-28. All languages and conditions.
const cards = [
  ["neo4-79", "Psyduck", "Neo Destiny", 274731, 9.39],
  ["ex11-64", "Ditto", "EX Delta Species", 276827, 17.77],
  ["neo4-44", "Jigglypuff", "Neo Destiny", 274696, 14.65],
  ["ex7-22", "Furret", "EX Team Rocket Returns", 276314, 10.29],
  ["hgss1-13", "Wobbuffet", "HeartGold & SoulSilver", 278985, 10.12],
  ["neo4-56", "Togepi", "Neo Destiny", 274708, 17.16],
  ["ecard2-17", "Jumpluff", "Aquapolis", 275089, 8.90],
  ["ex6-30", "Tangela", "EX FireRed & LeafGreen", 276206, 7.81],
  ["ex7-21", "Delibird", "EX Team Rocket Returns", 276313, 14.99],
  ["neo4-31", "Chansey", "Neo Destiny", 274683, 9.20],
  ["ecard1-89", "Poliwhirl", "Expedition", 274964, 7.22],
  ["ecard1-60", "Poliwrath", "Expedition", 274935, 11.41],
  ["ecard2-21", "Lanturn", "Aquapolis", 275093, 13.00],
  ["ecard3-107", "Swinub", "Skyridge", 275366, 21.73],
  ["ecard3-24", "Piloswine", "Skyridge", 275301, 20.51],
  ["ex11-35", "Ditto", "EX Delta Species", 276798, 21.11],
  ["ex11-37", "Ditto", "EX Delta Species", 276800, 24.29],
  ["ex11-61", "Ditto", "EX Delta Species", 276824, 15.67],
  ["neo4-13", "Light Azumarill", "Neo Destiny", 274665, 24.04],
].map(([id, name, set, product, price]) => ({
  id, name, set, product, price, number: id.split("-")[1],
  condition: id.startsWith("hgss1-") ? "EX" : "GD"
}));
