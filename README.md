# Pokédex

Next.js 15 (App Router), Tailwind CSS, Redux Toolkit, và [PokéAPI v2](https://pokeapi.co/docs/v2).

## Chạy local

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

## Cấu trúc (atomic)

- `src/components/atoms` — UI nhỏ (Button, Input, TypeChip, StatBar, …)
- `src/components/molecules` — kết hợp atoms (SearchField, PokemonCard, …)
- `src/components/organisms` — khối lớn (SiteHeader, PokemonGrid, PokemonDetailView, …)
- `src/components/templates` — bố cục trang (PokedexHomeTemplate)
- `src/store` — Redux store, slices (catalog, filters, favorites), selectors

## Tính năng

- Danh sách toàn bộ Pokémon (phân trang client “Load more”), tìm theo tên, lọc theo type
- Yêu thích (lưu `localStorage`) + lọc chỉ favorites
- Trang chi tiết: stats, abilities, flavor text, type matchups, moves (level-up mẫu), evolution tree

## Build

```bash
npm run build
npm start
```
