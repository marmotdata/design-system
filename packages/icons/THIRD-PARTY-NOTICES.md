# Third-party notices

`@marmotdata/icons` is MIT licensed. It bundles artwork from these projects under their own licences.

| Source | Used for | Licence |
|---|---|---|
| [Material Symbols](https://github.com/google/material-design-icons) by Google | Interface icons (`mm-icon`) | [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0) |
| [Simple Icons](https://github.com/simple-icons/simple-icons) | Provider marks | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [SVG Logos](https://github.com/gilbarbara/logos) by Gil Barbara | Provider marks | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [Devicon](https://github.com/devicons/devicon) | Provider marks | [MIT](https://github.com/devicons/devicon/blob/master/LICENSE) |

Each provider's source is its `icon` in `src/providers.data.json` (the prefix names the set). For example, the Atlassian, Discord, Linear and Notion marks come from SVG Logos (`logos:atlassian`, `logos:discord-icon`, `logos:linear-icon`, `logos:notion-icon`). Alertmanager has no mark of its own and uses the Prometheus mark from Simple Icons (`simple-icons:prometheus`), as part of the Prometheus project; Datadog uses `simple-icons:datadog`. Both come from `@iconify-json/simple-icons` 1.2.101 (Simple Icons 16.36.0).

## Official marks in `src/marks`

Marks that no icon set above carries are kept as SVG files in `src/marks` and referenced as `marks:<file>`. Each is the owner's published artwork, optimised with SVGO (no raster images); changes are listed beside it. Trademark policies, not open licences, govern their use.

| File | Mark | Source | Terms | Changes |
|---|---|---|---|---|
| `pinot.svg` | Apache Pinot | [apache.org/logos/res/pinot](https://www.apache.org/logos/res/pinot/) (`pinot.pdf`) | [ASF trademark policy](https://www.apache.org/foundation/marks/) | Glass mark cut from the wordmark, centred in a square |
| `iceberg.svg` | Apache Iceberg | [apache.org/logos/res/iceberg](https://www.apache.org/logos/res/iceberg/) (`iceberg.pdf`) | [ASF trademark policy](https://www.apache.org/foundation/marks/) | Circle mark cut from the wordmark; 97% opacity masks dropped |
| `deltalake.svg` | Delta Lake | [lfai/artwork](https://github.com/lfai/artwork/tree/main/projects/deltalake/icon/color) `deltalake-icon-color.svg` | [Linux Foundation trademark usage](https://www.linuxfoundation.org/trademark-usage) | None |
| `amundsen.svg` | Amundsen | [lfai/artwork](https://github.com/lfai/artwork/tree/main/projects/amundsen/icon/color) `amundsen-icon-color.svg` | [Linux Foundation trademark usage](https://www.linuxfoundation.org/trademark-usage) | None |
| `openmetadata.svg` | OpenMetadata | [open-metadata/OpenMetadata](https://github.com/open-metadata/OpenMetadata) `openmetadata-ui/.../assets/svg/logo-monogram.svg` (Apache 2.0 repository) | Collate trademark | Centred in a square |
| `redpanda.svg` | Redpanda | [redpanda-data/redpanda](https://github.com/redpanda-data/redpanda) `docs/icon-redpanda.svg` | Redpanda Data trademark | White glyph made a cut-out (one even-odd path), so `mono` keeps it |
| `confluent.svg`, `confluent-dark.svg` | Confluent | Logo in the confluent.io site header (December 2026) | Confluent trademark | Mark cut from the wordmark; the dark variant is the same mark in the text colour, as on Confluent's reversed logo |
| `firehose.svg` | Amazon Data Firehose | [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/), package 07312026, `Arch_Amazon-Data-Firehose_64.svg` | [AWS trademark guidelines](https://aws.amazon.com/trademark-guidelines/) | Glyph made a cut-out (one even-odd path) |
| `sagemaker.svg` | Amazon SageMaker AI | [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/), package 07312026, `Arch_Amazon-SageMaker-AI_64.svg` | [AWS trademark guidelines](https://aws.amazon.com/trademark-guidelines/) | Glyph made a cut-out (one even-odd path) |
| `bigquery.svg`, `gcs.svg`, `gke.svg`, `vertex-ai.svg` | BigQuery, Cloud Storage, GKE, Vertex AI | [Google Cloud icons](https://cloud.google.com/icons), core products pack, `*-512-color.svg` | [Google brand terms](https://about.google/brand-resource-center/) | Bounding box removed |
| `bigtable.svg`, `googlepubsub.svg` | Bigtable, Pub/Sub | [Google Cloud icons](https://cloud.google.com/icons), legacy pack | [Google brand terms](https://about.google/brand-resource-center/) | Styles inlined |
| `mysql-dark.svg` | MySQL (dark ground) | `logos:mysql-icon` from SVG Logos | CC0 1.0 artwork; Oracle trademark | Dolphin in the text colour, as on MySQL's reversed logo |

Other marks chosen for legibility at 16px: Cassandra uses `devicon:cassandra` (the eye without the wordmark) and SQL Server uses `devicon:microsoftsqlserver` (Simple Icons no longer carries it, so it had fallen back to ink). SFTP and HTTP have no brand mark and use Material Symbols (`drive-file-move-outline`, `webhook`).

Provider names and logos are trademarks of their owners. They are included only to identify the systems Marmot connects to and do not imply endorsement.
