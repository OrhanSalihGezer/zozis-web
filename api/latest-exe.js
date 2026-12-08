const GITHUB_RELEASES_URL = "https://api.github.com/repos/OrhanSalihGezer/zozis-uygulama/releases/latest";

export default async function handler(_request, response) {
  response.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");

  try {
    const releaseResponse = await fetch(GITHUB_RELEASES_URL, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    if (!releaseResponse.ok) throw new Error(`GitHub returned ${releaseResponse.status}`);

    const release = await releaseResponse.json();
    const asset = release.assets?.find((item) => /setup.*\.exe$/i.test(item.name))
      || release.assets?.find((item) => /\.exe$/i.test(item.name));

    if (!asset) throw new Error("Latest release has no Windows installer.");

    const version = asset.name.replace(/^Zozis\.Setup\./i, "").replace(/\.exe$/i, "");
    return response.status(200).json({ url: asset.browser_download_url, version });
  } catch (error) {
    console.error("Could not resolve latest Zozis installer:", error);
    return response.status(502).json({ message: "Latest installer is temporarily unavailable." });
  }
}
