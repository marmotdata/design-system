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
| `alation.svg` | Alation | [alation.com](https://www.alation.com/) favicon `icon-light.svg` (December 2026) | Alation trademark | Centred in a square; unused clip path dropped; gradient id prefixed (`mm-alation-a`) |
| `atlan.svg`, `atlan-dark.svg` | Atlan | [atlan.com/brand/logo](https://atlan.com/brand/logo/) `atlan-logo-blue.svg`; dark variant from `atlan-logo-white.svg` | Atlan trademark | The 'a' with its cyan circle cut from the logotype (Atlan's favicon is this 'a', published only as PNG), centred in a square; the dark variant is the same cut from Atlan's white logo |
| `census.svg` | Census | [app.getcensus.com](https://app.getcensus.com/) favicon `https://assets.getcensus.com/favicon.svg` (December 2026) | Census (Fivetran) trademark | Outer wrapper SVG, offset transform and prefers-color-scheme style dropped; centred in a square |
| `collibra.svg` | Collibra | [collibra.com](https://www.collibra.com/) favicon `astro-assets/favicons/favicon.svg` (December 2026) | Collibra trademark | Class style inlined as fill |
| `datahub.svg` | DataHub | [datahub-project/datahub](https://github.com/datahub-project/datahub) `datahub-web-react/public/assets/logos/datahublogo.svg` (new branding, March 2026) | Apache 2.0 repository; DataHub Project trademark | Inkscape metadata removed |
| `freshdesk.svg` | Freshdesk | [freshworks.com/freshdesk](https://www.freshworks.com/freshdesk/) `freshdesk-logo-icon.svg` (product icon in the site header, December 2026) | Freshworks trademark | None |
| `gravitino.svg` | Apache Gravitino | [apache/gravitino](https://github.com/apache/gravitino) `web-v2/web/public/icons/gravitino.svg` (same mark as [apache.org/logos/res/gravitino](https://www.apache.org/logos/res/gravitino/) `gravitino.pdf`) | [ASF trademark policy](https://www.apache.org/foundation/marks/) | Centred in a square |
| `guru.svg`, `guru-dark.svg` | Guru | Logo in the [getguru.com](https://www.getguru.com/) site header (December 2026) | Guru Technologies trademark | Mark cut from the wordmark, centred in a square; the header draws it white on a dark ground, so the light variant uses the site's black (#080B0E, as in the favicon) and the dark variant the text colour |
| `hightouch.svg`, `hightouch-dark.svg` | Hightouch | [hightouch.com](https://hightouch.com/) `logo-mark.svg` (site header, December 2026) | Hightouch trademark | Centred in a square; the dark variant is the same mark in the text colour, as on Hightouch's white favicon mark (`favicon.svg`) |
| `kestra.svg` | Kestra | [kestra-io/kestra](https://github.com/kestra-io/kestra) `ui/src/assets/ks-icon.svg` | Apache 2.0 repository; Kestra trademark | Centred in a square |
| `lightdash.svg` | Lightdash | [lightdash/lightdash](https://github.com/lightdash/lightdash) `packages/frontend/public/logo-icon.svg` | MIT repository; Lightdash trademark | None |
| `marquez.svg`, `marquez-dark.svg` | Marquez | [lfai/artwork](https://github.com/lfai/artwork/tree/main/projects/marquez/icon/black) `marquez-icon-black.svg` | [Linux Foundation trademark usage](https://www.linuxfoundation.org/trademark-usage) | Unused style block removed; centred in a square. Dark variant `marquez-dark.svg` is `icon/color/marquez-icon-color.svg` (teal nodes, light-grey links, made for dark grounds) with its classes inlined as fills |
| `mediawiki.svg` | MediaWiki | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:MediaWiki-2020-icon.svg) `MediaWiki-2020-icon.svg` (Serhio Magpie) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); Wikimedia Foundation trademark ([trademark policy](https://foundation.wikimedia.org/wiki/Policy:Trademark_policy)) | Style block inlined (gradient fill and 0.65 petal opacity as attributes); gradient id prefixed `mm-mediawiki-` |
| `onetrust.svg`, `onetrust-dark.svg` | OneTrust | [OneTrust brand portal](https://www.onetrust.com/brand/) `ot-logo.zip`, `Symbol/ot-logo-symbol-lockup-black.svg` | OneTrust trademark ([brand portal](https://www.onetrust.com/brand/)) | Illustrator private data dropped, centred in a square; the dark variant is the same mark in the text colour, as on the published `ot-logo-symbol-lockup-white.svg` |
| `smartsheet.svg` | Smartsheet | Logo in the [smartsheet.com](https://www.smartsheet.com/) site header (December 2026), `smartsheet-logo-horizontal.svg` | Smartsheet trademark | Check mark cut from the wordmark, style inlined, centred in a square; dark variant generated in ink at build time |
| `stepfunctions.svg` | AWS Step Functions | [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/), package 07312026, `Arch_AWS-Step-Functions_64.svg` | [AWS trademark guidelines](https://aws.amazon.com/trademark-guidelines/) | Glyph made a cut-out (one even-odd path) |

Other marks chosen for legibility at 16px: Cassandra uses `devicon:cassandra` (the eye without the wordmark) and SQL Server uses `devicon:microsoftsqlserver` (Simple Icons no longer carries it, so it had fallen back to ink). Fivetran and ServiceNow use `devicon:fivetran` and `devicon:servicenow`. SFTP, HTTP, LDAP, data contracts and glossary files have no brand mark and use Material Symbols (`drive-file-move-outline`, `webhook`, `group-outline`, `contract-outline`, `dictionary-outline`).

A one-colour mark too dark to read on Peat (#151210) and with no published dark artwork, such as Amplitude, Pulsar, Sentry, Zendesk and Smartsheet, gets a dark variant at build time: the same shapes in the text colour, as a reversed logo would be.

Provider names and logos are trademarks of their owners. They are included only to identify the systems Marmot connects to and do not imply endorsement.
