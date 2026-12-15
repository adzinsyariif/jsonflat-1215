# jsonflat-1215

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/adzinsyariif/jsonflat-1215/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/adzinsyariif/jsonflat-1215/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Fastest nested JSON flattener to dotted CSV: reads a JSON array of
objects from `/input/<id>.in`, flattens nested plain objects into
dotted column names, and writes the CSV table to `/output/<id>.out`.

Design notes:

- One `JSON.parse` pass, then a single flattening walk. A trie of key
  paths means each leaf hashes only its own key in a small dictionary
  instead of the whole dotted path; the full path string is built once
  per distinct path. A dotted key and the matching nested path still
  merge into one column through the column table.
- Cells are escaped once, while flattening. Arrays are written with
  `JSON.stringify`, numbers and booleans with `String`, null and
  missing fields are empty cells, and an empty object names no column.
- Columns are sorted with JavaScript's default string order.
- Sparse rows are emitted as comma gaps between sorted cell positions
  (cached comma runs), dense rows with fill-and-join, so wide sparse
  tables do not pay for an array of empty cells per row.

Run with Node.js 22: `node main.ts`.
