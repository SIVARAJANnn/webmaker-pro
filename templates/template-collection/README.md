# The Template Collection

Run `node preview.cjs` from this directory and open [the local collection](http://127.0.0.1:8766/). The preview server supports byte-range requests for Vanta’s scroll-controlled videos. Keep the folders and their relative paths together when hosting the site.

The collection has 17 pages. The homepage shows all 12 templates in preview order, with Vanta last. Kai Moreno keeps its separate Work and Contact pages. Inkwell keeps its separate Artists and Booking pages. Each template page has collection navigation.

## Integration and checks

- The 16 template pages retain their original markup apart from shared navigation, a link correction for the two multi-page templates, and the wiring for Stillwater Custom. Vanta uses the repaired preview.
- Stillwater loads its exported configuration. The supplied configuration contains no saved content, media, or theme overrides.
- The file comparison checked 344 template files byte for byte and 363 paths over HTTP. Browser checks covered all 16 template routes, the mobile and desktop gallery, the Nacre cart, Morpho PNG export, Kai project links, Inkwell subpages, the Drafthouse plot, Contour layers, and Vanta’s reveal and four finishes.
- Checkout, email and booking use the supplied demo behavior. Live service integration is a separate step.
