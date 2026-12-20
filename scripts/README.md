# Official gallery metadata import

Run `python scripts/import_catalog.py` from the project root (Python 3 + `requests`). Four workers fetch the public gallery sitemap's case pages with bounded retries. Output is deterministic by title apart from retrieval timestamps.

`catalog.json` stores short case metadata, source URLs and provenance image URLs. Images are not downloaded and must not be assumed licensed. Bulk location fields remain empty; do not place cases on a map without separately verifying locations.

`coverage.json` records discovered/imported totals, failures and limitations. The gallery is a public selection of cases, not an inventory of every broadcast segment. Unknown status remains Unknown; an Open label describes the source archive, not an independently verified present-day investigation. Check linked sources for updates before relying on details.
