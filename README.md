# PPV M3U
### Script that automatically maintains M3U playlists based on PPV.land and its mirrors.

Playlists are automatically updated every 30 minutes via GitHub Actions.

[All streams](https://raw.githubusercontent.com/ArchieDxncan/ppv-m3u/main/m3u/full.m3u)

[24/7 streams](https://raw.githubusercontent.com/ArchieDxncan/ppv-m3u/main/m3u/24-7.m3u)

[All streams except 24/7](https://raw.githubusercontent.com/ArchieDxncan/ppv-m3u/main/m3u/event.m3u)

## Configure mirrors

Add the working mirror base URLs to [`mirrors.json`](mirrors.json), as a JSON array:

```json
[
  "https://your-working-mirror.example",
  "https://another-mirror.example"
]
```

Use the site's base URL, not the `/api/streams` endpoint. The updater checks each mirror's API and uses the first one that responds. If none work, it exits with an error rather than silently succeeding.
