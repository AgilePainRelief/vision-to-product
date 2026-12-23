# The cards folder is named backlog

The folder that holds the cards is `backlog/`, in the product folder. It holds activities and steps as well as stories, so it holds more than a Scrum Product Backlog, and the Product backlog page shows only a part of it. On 2026-12-23 we weighed a new name and kept `backlog/`.

The name stays for two reasons. The story map and the Product backlog page both draw the same cards, so a name taken from one page hides the other. And [Backlog.md](https://github.com/MrLesk/Backlog.md) names its own folder `backlog/` and can read another path, with `backlog_directory` in `backlog.config.yml`. We want both tools to work in one repository, so one folder with one name must stay possible.

## Considered Options

- `story-map/`: it matches the `story map` section of `product.yml`. It implies that only the story map reads the folder.
- `cards/`: the engineering folder holds cards too.
- `map/`: the product has two maps.
- `stories/`: activities and steps are not stories.

## Consequences

- "Backlog" has two meanings. `GLOSSARY.md` keeps them apart: the backlog folder holds every card, and the product backlog is the page with the ordered list of active stories.
- The shared name is not yet compatibility. Backlog.md keeps its tasks in `backlog/tasks/`, with its own filenames and properties, and `vision-to-product check` refuses those today.
