# Anchor Descent

An interactive WeCompute game that introduces gradient descent through a boat-and-anchor metaphor. The boat represents the current model parameter, the underwater landscape represents loss, and the anchor measures the local loss and gradient.

## Run locally

Open `index.html` directly in a browser, or serve this directory with any static web server. The game has no build step and no third-party dependencies.

## Publish free with GitHub Pages

1. Create the public repository `SheComputes/anchor-descent`.
2. Push the contents of this directory to its `main` branch.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, `main`, and `/ (root)`.

The game will be available at `https://shecomputes.github.io/anchor-descent/`. No custom domain or paid hosting is required.

## Embed in the SheComputes site

```html
<iframe
  src="https://shecomputes.github.io/anchor-descent/"
  title="Anchor Descent gradient descent game"
  loading="lazy"
  allowfullscreen>
</iframe>
```

Keep a normal link to the game near the iframe so visitors can open it full-screen and so the activity remains usable if embedded content is blocked.
