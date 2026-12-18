# Equilibrium Conversion Lab

An interactive chart for a reversible reaction **A ⇌ B in an adiabatic reactor**. The reactor outlet sits where the **energy-balance line** meets the **equilibrium-conversion curve**. Students change the feed and watch that point move.

Developed for the course *2185382 Chemical Engineering Solution Toward Circular Economy* (Reaction Engineering lecture), Chulalongkorn University.

![Screenshot of the Equilibrium Conversion Lab](docs/screenshot.png)

## What students can do

- Switch between an **exothermic** and an **endothermic** reaction.
- Move the **feed temperature** (300–600 K) and the **inert-to-reactant ratio** (0–5, with the reactant mole fraction shown).
- Add **beds with interstage cooling or reheating** (1–4 beds) and watch the staircase climb past the single-bed limit.
- **Pin** up to four cases to compare energy-balance lines.
- Read the outlet conversion and temperature, the temperature change, K at the outlet and the slope of the line, with a sentence explaining the current case.
- Complete **three missions** with automatic checking:
  1. Beat the heat – reach X ≥ 0.50 with a 333 K exothermic feed
  2. Stage it – reach X ≥ 0.75 with the fewest beds
  3. Feed the endotherm – reach X ≥ 0.50 with the feed limited to 550 K

The graph and controls fit on one laptop screen. Mission progress is stored in the browser's `localStorage`; nothing is sent to a server.

## Run it

It is a static web page – no build step and no dependencies.

- **Locally:** open `index.html` in a browser, or serve the folder:
  ```bash
  npx serve .        # or: python3 -m http.server 8000
  ```
- **GitHub Pages:** push this repository to GitHub, then go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. The lab will be published at `https://<your-username>.github.io/<repository-name>/`.

The page uses Google Fonts; without internet access it falls back to system fonts and still works.

## Project structure

```
index.html          Page markup
css/style.css       Styles (light and dark themes, responsive down to phone width)
js/model.js         Equilibrium and energy-balance model (also loadable in Node for tests)
js/app.js           Chart, controls, readouts and missions
tests/              Model tests (Node's built-in test runner)
docs/screenshot.png Screenshot for this README
```

## Tests

The tests check that the default case matches the textbook figure (Xe ≈ 0.33 at ≈ 467 K for a 333 K feed), that the outlet lies on both curves, the direction of every trend (inert, feed temperature, number of beds) and that every mission can be completed.

```bash
node --test        # Node 18 or newer
```

The same tests run on every push through GitHub Actions (`.github/workflows/test.yml`).

## About the model

- Reaction **A ⇌ B** with no change in moles, so pressure and dilution do not move the equilibrium.
- Equilibrium: **K = Xe / (1 − Xe)**, with van 't Hoff temperature dependence at constant ΔH. K = 1 at 452 K (K₂₉₈ = 10⁵ exothermic, 10⁻⁵ endothermic).
- Adiabatic energy balance with ΔCp = 0: **X = Σθᵢ·Cp,ᵢ·(T − T₀) / (−ΔH)**.
- ΔH = ∓83.7 kJ/mol (∓20 kcal/mol); Cp,A = Cp,B = Cp,I = 209 J/(mol·K) (50 cal/(mol·K)).
- Each bed is adiabatic and reaches equilibrium; between beds the stream is cooled (or reheated) back to the feed temperature.

Values follow a classic textbook example (H. S. Fogler, *Elements of Chemical Reaction Engineering*).

## License

[MIT](LICENSE) © 2026 Rungthiwa Methaapanon
