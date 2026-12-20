Current Rift release at [rift.software](https://rift.software/).

Current Rift main at [rift.software/latest](https://rift.software/latest/).

## Umami

The tracker records production visits on `rift.software` with a `stable` or `latest` tag. It respects Do Not Track and ignores URL fragments. Copy events indicate intent. They cannot verify an installation.

- `install_copy` records a successful Homebrew or archive command copy. `service_copy` counts the service setup block.
- `config_copy` identifies TOML examples by page, heading and position. No clipboard contents are sent.
- `homepage_cta`, `layout_select` and `outbound_click` distinguish placements, layouts and destinations.
- `search_no_results` records only the query length. `search_result_click` records the destination path.
- `docs_feedback` records the page and a yes/no answer.
