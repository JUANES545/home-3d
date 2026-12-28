# Home 3D

[Home](https://juanes545.github.io/home-3d/) · [Workshop view](https://juanes545.github.io/home-3d/room-divider/)

GitHub Pages serves the root of `main` without a build step. Keep `room-divider/` as a direct entry point, not a redirect or a camera setting. The workshop only loads its own files and the bundled MIT-licensed Three.js runtime. The home imports the divider dimensions, not the other way around.

`room-divider/parts.js` defines the finished sizes and positions in millimetres. Coordinates start at the left edge of the body, the finished floor and the living-room face. The home converts these values to centimetres and shows the two F3 doors closed. Only the workshop viewer rotates them. The workshop groups identical parts by code and exports a semicolon-delimited quotation list. Keep the sheet revision and dimensions in sync with the geometry. The plinth is an assembly envelope; site fitting, anchor selection and fabrication allowances are not specified.

Use procedural artwork only. Keep private photos, site identifiers and local file paths out of the published tree.
