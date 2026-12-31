# Home 3D

[Home](https://juanes545.github.io/home-3d/) · [Workshop view](https://juanes545.github.io/home-3d/room-divider/) · [The Frame walkthrough](https://juanes545.github.io/home-3d/the-frame/)

The walkthrough uses one timeline for both SVG views. It illustrates positioning, not drilling or cutting coordinates. Keep hardware references specific to the 55-inch LS03HE and distinguish the proposed spacer from the manufacturer's instructions.

The three transparent textures in `baskets/` are cutouts from the user's Glenmal reference image. Each file name identifies the basket diameter in centimetres.

GitHub Pages serves the root of `main` without a build step. Keep `room-divider/` as a direct entry point, not a redirect or a camera setting. The workshop only loads its own files and the bundled MIT-licensed Three.js runtime. The home imports the divider dimensions, not the other way around.

`room-divider/parts.js` defines the finished sizes and positions in millimetres. Coordinates start at the left edge of the body, the finished floor and the living-room face. The home converts these values to centimetres and shows the two F3 doors closed. Only the workshop viewer rotates them. The workshop groups identical parts by code and exports a semicolon-delimited quotation list. Keep the sheet revision and dimensions in sync with the geometry. The plinth is an assembly envelope; site fitting, anchor selection and fabrication allowances are not specified.

The five reduced Wikimedia Commons adaptations in `prints/` are used only on the TV wall. See [print credits](https://juanes545.github.io/home-3d/#credits) for sources, authors, edits and licensing. The palm and monarch adaptations are CC BY-SA 4.0, the mountain landscape is CC BY-SA 2.0, and the hummingbird and coffee illustrations are public domain. The TV image remains procedural. Keep private photos, full-size print files, product references, site identifiers and local file paths out of the published tree.
