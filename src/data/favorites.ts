// The Favorites page (src/pages/favorites.astro): each favorite with a short description and links.

export type Favorite = {
  title: string;
  by: string;
  year: number;
  about: string;
  links: { label: string; href: string }[];
};

export const favorites: { category: string; items: Favorite[] }[] = [
  {
    category: "Music",
    items: [
      {
        title: "Wunna",
        by: "Gunna",
        year: 2020,
        about:
          "Gunna's second studio album, on YSL Records and 300 Entertainment, with Young Thug, Lil Baby, Roddy Ricch and Travis Scott.",
        links: [
          { label: "apple music", href: "https://music.apple.com/us/album/wunna/1514515498" },
          { label: "wikipedia", href: "https://en.wikipedia.org/wiki/Wunna_(album)" },
        ],
      },
    ],
  },
  {
    category: "Movies",
    items: [
      {
        title: "Coming to America",
        by: "John Landis",
        year: 1988,
        about:
          "Eddie Murphy as Akeem, the crown prince of Zamunda, who leaves the palace for Queens, New York, to find a wife who'll love him for himself. With Arsenio Hall and James Earl Jones.",
        links: [
          { label: "imdb", href: "https://www.imdb.com/title/tt0094898/" },
          { label: "wikipedia", href: "https://en.wikipedia.org/wiki/Coming_to_America" },
        ],
      },
    ],
  },
];
