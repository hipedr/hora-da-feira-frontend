# Créditos das fotos

As imagens em `public/photos` são de bancos gratuitos e foram baixadas para o
protótipo rodar 100% offline. Abaixo, a origem de cada arquivo.

## Unsplash

Usadas sob a [licença Unsplash](https://unsplash.com/license). Crédito ao Unsplash.

- `market`, `veggies`, `tomatoes`, `tomatoes2`*, `strawberries`, `berries`, `honey`,
  `greens`, `lettuce`*, `eggs`*, `greens2`, `market2`, `field`, `stall`, `farmer`*,
  `farm`, `farmer2`, `field2`, `potatoes`, `bananas`, `bowl`, `salad`, `herbs`, `food`
- IDs originais em `src/mocks/images.ts`.

\* substituídas por imagens do Wikimedia Commons (ver abaixo) mantendo o mesmo
nome de arquivo.

## Wikimedia Commons

| Arquivo | Autor | Licença | Obra |
| --- | --- | --- | --- |
| `eggs.jpg` | Famartin | CC BY-SA 4.0 | [Six eggs in an open carton](https://commons.wikimedia.org/wiki/File:2020-05-05_19_28_51_Six_eggs_in_an_open_carton_of_a_dozen_Large_Grade_A_Chicken_Eggs_from_Egg-land%27s_Best_in_the_Franklin_Farm_section_of_Oak_Hill,_Fairfax_County,_Virginia.jpg) |
| `lettuce.jpg` | Dwight Sipler | CC BY 2.0 | [Lettuce Mini Heads](https://commons.wikimedia.org/wiki/File:Lettuce_Mini_Heads_(7331119710).jpg) |
| `tomatoes2.jpg` | Pluma | CC BY-SA 3.0 | [Cherry tomatoes](https://commons.wikimedia.org/wiki/File:Cherry_tomatoes.jpg) |
| `farmer.jpg` | Bernard Gagnon | CC BY-SA 3.0 | [Woman at work, Gujarat](https://commons.wikimedia.org/wiki/File:Woman_at_work,_Gujarat.jpg) |
| `bread.jpg` | Agelaia | CC BY 4.0 | [Sourdough Bread Loaf](https://commons.wikimedia.org/wiki/File:Sourdough_Bread_Loaf.jpg) |
| `cheese.jpg` | Paulmcdonald | CC BY-SA 3.0 | [Parmesan Cheese Wheel](https://commons.wikimedia.org/wiki/File:Parmesan_Cheese_Wheel_-_Whole_Foods.JPG) |
| `basil.jpg` | Pixelmaniac pictures | CC0 | [Young basil plant](https://commons.wikimedia.org/wiki/File:Young_basil_plant.JPG) |
| `granola.jpg` | Ella Olsson | CC BY 2.0 | [Vegan granola bowl](https://commons.wikimedia.org/wiki/File:Vegan_granola_bowl_(44302860265).jpg) |
| `beer.jpg` | Nemracc | CC BY-SA 4.0 | [Beer glass microbrewery Heimatliebe](https://commons.wikimedia.org/wiki/File:Beer_glass_microbrewery_Heimatliebe_in_Duderstadt,_Lower_Saxony,_Germany.jpg) |
| `cake.jpg` | B&M Stores | CC BY 2.0 | [Homemade Angel Slice Cake](https://commons.wikimedia.org/wiki/File:Homemade_Angel_Slice_Cake_Stock_Photo_(48754448236).jpg) |
| `cookies.jpg` | Kimberly Vardeman | CC BY 2.0 | [Chocolate Chip Cookies](https://commons.wikimedia.org/wiki/File:Chocolate_Chip_Cookies_-_kimberlykv.jpg) |
| `lentils.jpg` | Sanjay Acharya | CC BY-SA 4.0 | [Split Red Lentil](https://commons.wikimedia.org/wiki/File:Split_Red_Lentil.jpg) |
| `butter.jpg` | Carey Tilden | CC BY 2.0 | [Butter with a butter knife](https://commons.wikimedia.org/wiki/File:Butter_with_a_butter_knife.jpg) |
| `juice.jpg` | Shixart1985 | CC BY 2.0 | [Freshly squeezed orange juice](https://commons.wikimedia.org/wiki/File:Freshly_squeezed_orange_juice_served_in_a_glass_and_pitcher_next_to_a_notebook_and_a_bowl_of_fruits.jpg) |
| `coffee.jpg` | — | CC BY-SA 3.0 | [Espresso-roasted coffee beans](https://commons.wikimedia.org/wiki/File:Espresso-roasted_coffee_beans.jpg) |
| `broccoli.jpg` | Ivar Leidus | CC BY-SA 4.0 | [Romanesco broccoli](https://commons.wikimedia.org/wiki/File:Romanesco_broccoli_(Brassica_oleracea).jpg) |

## Domínio público / CC0

- `wine.jpg`, `yogurt.jpg` — Rawpixel, CC0.
- `rice.jpg` — WordPress Photo Directory, CC0.
- `flowers.jpg` — StockSnap, CC0.

## Como trocar

Substitua o arquivo em `public/photos` mantendo o nome, ou adicione uma chave em
`src/mocks/images.ts` e referencie no seed de `src/mocks/data.ts`.
