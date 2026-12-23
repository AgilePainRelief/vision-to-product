# Cook more often

What keeps a household cooking at home, and what stops it.

```mermaid
flowchart LR
  cook([Meals cooked<br/>at home]) -->|+| saved([Recipes<br/>saved])
  saved -->|+| ideas([Ideas for<br/>dinner])
  ideas -->|+| cook
  saved -->|+| search([Time to find<br/>a recipe])
  search -->|−| cook

  linkStyle 0,1,2,3 stroke:#2e7d32,stroke-width:2px,color:#2e7d32
  linkStyle 4 stroke:#c0392b,stroke-width:2px,color:#c0392b
```

- **The good loop:** each meal adds recipes, and more recipes give more ideas for dinner.
- **The loop that slows it:** a long list of recipes takes longer to search. Search and favourites keep that time short.
